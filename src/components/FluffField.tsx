import { useEffect, useRef } from 'react'

interface Seed {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  a: number
  tw: number
}

/**
 * 背景に漂う「ひかりの綿毛」。やわらかく上へ昇る光の粒。
 * 1万人が使う前提で軽くしてある:
 *   - 光のにじみは最初に1回だけ描いた絵を貼る（毎回ぼかさない）
 *   - 1秒に約30回だけ描く／画面が隠れている間は止める
 *   - 「動きを減らす」設定の端末では静止
 */
export default function FluffField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let seeds: Seed[] = []
    let raf = 0
    let last = 0

    // にじんだ光の粒を1回だけ描いておく
    const S = 48
    const sprite = document.createElement('canvas')
    sprite.width = S
    sprite.height = S
    const sctx = sprite.getContext('2d')
    if (sctx) {
      const g = sctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
      g.addColorStop(0, 'rgba(255, 250, 235, 1)')
      g.addColorStop(0.16, 'rgba(255, 244, 214, 0.9)')
      g.addColorStop(0.42, 'rgba(243, 201, 130, 0.22)')
      g.addColorStop(1, 'rgba(243, 201, 130, 0)')
      sctx.fillStyle = g
      sctx.fillRect(0, 0, S, S)
    }

    const spawn = (atBottom = false): Seed => ({
      x: Math.random() * w,
      y: atBottom ? h + Math.random() * 40 : Math.random() * h,
      r: 0.7 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(0.08 + Math.random() * 0.4),
      a: 0.25 + Math.random() * 0.55,
      tw: Math.random() * Math.PI * 2,
    })

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round((w * h) / 22000)
      seeds = Array.from({ length: Math.max(14, Math.min(34, count)) }, () => spawn())
    }

    const paint = () => {
      ctx.clearRect(0, 0, w, h)
      for (const s of seeds) {
        const twinkle = (Math.sin(s.tw) + 1) / 2
        const size = s.r * 9
        ctx.globalAlpha = s.a * (0.35 + 0.65 * twinkle)
        ctx.drawImage(sprite, s.x - size / 2, s.y - size / 2, size, size)
      }
      ctx.globalAlpha = 1
    }

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (t - last < 33) return
      last = t
      for (const s of seeds) {
        s.tw += 0.036
        s.x += s.vx
        s.y += s.vy
        if (s.y < -14) Object.assign(s, spawn(true))
        if (s.x < -14) s.x = w + 14
        else if (s.x > w + 14) s.x = -14
      }
      paint()
    }

    const start = () => {
      cancelAnimationFrame(raf)
      if (reduce || document.visibilityState === 'hidden') return
      raf = requestAnimationFrame(frame)
    }
    const onVisible = () => {
      if (document.visibilityState === 'hidden') cancelAnimationFrame(raf)
      else start()
    }
    const onResize = () => {
      resize()
      paint()
    }

    resize()
    paint()
    start()
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  return <canvas ref={ref} className="fluff-field" aria-hidden="true" />
}
