import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'

interface Props {
  /**
   * bloom … ひらいた瞬間、まわりに種がはじける（約1秒）
   * sea   … 達成の瞬間、画面いっぱいに綿毛が舞い上がる「綿毛の海」（約3秒）
   */
  kind: 'bloom' | 'sea'
}

interface P {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  delay: number
  life: number
  sway: number
  phase: number
}

/**
 * 1回きりの演出。終わったら描くのをやめる（常時は動かさない＝電池と読みやすさを守る）。
 * 光の粒は1枚の絵を先に作って貼るだけなので軽い。「動きを減らす」設定では何も出さない。
 */
export default function Burst({ kind }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas || prefersReducedMotion()) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // 光の粒（綿毛）を1枚だけ描いておく
    const S = 64
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = S
    const sc = sprite.getContext('2d')
    if (!sc) return
    const g = sc.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.18, 'rgba(255,246,220,0.9)')
    g.addColorStop(0.5, 'rgba(255,207,112,0.28)')
    g.addColorStop(1, 'rgba(255,207,112,0)')
    sc.fillStyle = g
    sc.fillRect(0, 0, S, S)
    sc.strokeStyle = 'rgba(255,250,240,0.85)'
    sc.lineWidth = 1
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      sc.beginPath()
      sc.moveTo(S / 2 + Math.cos(a) * 4, S / 2 + Math.sin(a) * 4)
      sc.lineTo(S / 2 + Math.cos(a) * 13, S / 2 + Math.sin(a) * 13)
      sc.stroke()
    }

    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    const ps: P[] = []
    let total = 0

    if (kind === 'bloom') {
      // 綿毛の芯の位置から はじけさせる
      const box = canvas.getBoundingClientRect()
      const core = canvas.parentElement?.querySelector('.bf__core')?.getBoundingClientRect()
      const ox = core ? core.left + core.width / 2 - box.left : w / 2
      const oy = core ? core.top + core.height / 2 - box.top : h * 0.45
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + rnd(-0.2, 0.2)
        const sp = rnd(70, 150)
        ps.push({
          x: ox,
          y: oy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 30,
          size: rnd(14, 26),
          delay: rnd(0, 120),
          life: rnd(700, 1000),
          sway: 0,
          phase: 0,
        })
      }
      total = 1200
    } else {
      const n = Math.round(Math.min(46, Math.max(28, w / 9)))
      for (let i = 0; i < n; i++) {
        ps.push({
          x: rnd(-0.05, 1.05) * w,
          y: h + rnd(10, 60),
          vx: rnd(-14, 14),
          vy: -rnd(0.5, 0.85) * h,
          size: rnd(18, 44),
          delay: rnd(0, 1300),
          life: rnd(1500, 1900),
          sway: rnd(8, 26),
          phase: rnd(0, Math.PI * 2),
        })
      }
      total = 3300
    }

    const t0 = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const t = now - t0
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        const k = (t - p.delay) / p.life
        if (k <= 0 || k >= 1) continue
        // 出だしは速く、あとはふわりと
        const e = 1 - (1 - k) * (1 - k)
        const sec = (p.life / 1000) * e
        const x = p.x + p.vx * sec + Math.sin(p.phase + k * 6) * p.sway
        const y = p.y + p.vy * sec
        ctx.globalAlpha = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85
        const s = p.size * (kind === 'bloom' ? 1 - k * 0.5 : 1)
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s)
      }
      ctx.globalAlpha = 1
      if (t < total) raf = requestAnimationFrame(frame)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [kind])

  return <canvas ref={ref} className={`burst burst--${kind}`} aria-hidden="true" />
}
