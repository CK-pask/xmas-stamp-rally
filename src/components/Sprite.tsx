import { PUFF_CALYX, PUFF_HAIR_LONG, PUFF_HAIR_SHORT, PUFF_STEM } from '../lib/puff'

/**
 * 小さな絵の「型」。ここで1回だけ描いて、各所は <use> で呼び出す。
 * （スポットの数だけ毎回描くより軽く、色は CSS 変数で差し替えられる）
 *   #fluff … ともった綿毛（やわらかく透ける綿の玉と、茎）
 *   #seed  … まだの印（点線の丸と茎だけ。ぬりの有無で、日なたでも一目で見分けられる）
 * 細い糸の先に点をたくさん並べる描き方はしない（集まると虫や胞子に見える）。
 */
export default function Sprite() {
  return (
    <svg className="sprite" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="fgGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="fg-glow-0" />
          <stop offset="0.55" className="fg-glow-1" />
          <stop offset="1" className="fg-glow-2" />
        </radialGradient>
        <radialGradient id="fgBall" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="fg-ball-0" />
          <stop offset="0.3" className="fg-ball-1" />
          <stop offset="0.62" className="fg-ball-2" />
          <stop offset="0.86" className="fg-ball-3" />
          <stop offset="1" className="fg-ball-4" />
        </radialGradient>
      </defs>

      <symbol id="fluff" viewBox="0 0 100 100">
        <circle cx="50" cy="40" r="40" fill="url(#fgGlow)" />
        <path d={PUFF_STEM} className="fl-stem" />
        <path d={PUFF_CALYX} className="fl-calyx" />
        <circle cx="50" cy="40" r="30" fill="url(#fgBall)" />
        <path d={PUFF_HAIR_LONG} className="fl-hair" />
        <path d={PUFF_HAIR_SHORT} className="fl-hair fl-hair--b" />
        <circle cx="50" cy="40" r="9" fill="url(#fgBall)" />
      </symbol>

      <symbol id="seed" viewBox="0 0 100 100">
        <path d={PUFF_STEM} className="sd-stem" />
        <path d={PUFF_CALYX} className="sd-calyx" />
        <circle cx="50" cy="40" r="22" className="sd-ball" />
      </symbol>

      <symbol id="ribbon" viewBox="0 0 24 18">
        <path d="M12 8C8.6 3.2 3.6 1.6 2.6 4.6S5.4 12.6 12 8z" className="rb-wing" />
        <path d="M12 8c3.4-4.8 8.4-6.4 9.4-3.4S18.6 12.6 12 8z" className="rb-wing" />
        <path d="M11.2 9 7.4 16.6l3.2-1.3L12.2 9z" className="rb-tail" />
        <path d="M12.8 9l3.8 7.6-3.2-1.3L11.8 9z" className="rb-tail" />
        <circle cx="12" cy="8" r="2.3" className="rb-knot" />
      </symbol>
    </svg>
  )
}
