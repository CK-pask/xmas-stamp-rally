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
 * prefers-reduced-motion では静止させる。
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

    const spawn = (atBottom = false): Seed => ({
      x: Math.random() * w,
      y: atBottom ? h + Math.random() * 40 : Math.random() * h,
      r: 0.6 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -(0.04 + Math.random() * 0.22),
      a: 0.22 + Math.random() * 0.5,
      tw: Math.random() * Math.PI * 2,
    })

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round((w * h) / 24000)
      seeds = Array.from({ length: Math.max(14, Math.min(46, count)) }, () => spawn())
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const s of seeds) {
        s.tw += 0.018
        const twinkle = (Math.sin(s.tw) + 1) / 2
        // 微細な綿毛芯（パール白）
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 247, 224, ${s.a * (0.4 + 0.6 * twinkle)})`
        ctx.shadowColor = 'rgba(243, 201, 130, 0.85)'
        ctx.shadowBlur = 12
        ctx.fill()
        // 大きいものは外側にもう一段ほのかな膜
        if (s.r > 1.6) {
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(243, 201, 130, ${s.a * 0.06})`
          ctx.shadowBlur = 0
          ctx.fill()
        }
        if (!reduce) {
          s.x += s.vx
          s.y += s.vy
          if (s.y < -12) Object.assign(s, spawn(true))
          if (s.x < -12) s.x = w + 12
          else if (s.x > w + 12) s.x = -12
        }
      }
      ctx.shadowBlur = 0
      if (!reduce) raf = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="fluff-field" aria-hidden="true" />
}
