/**
 * 小さな絵の「型」。ここで1回だけ描いて、各所は <use> で呼び出す。
 * （8ヶ所ぶんを毎回描くより軽く、色は CSS 変数で差し替えられる）
 *   #fluff … ともった あかり（やわらかい光の玉と、ひとつのきらめき）
 *   #seed  … まだの印（きらめきの線だけ。ぬりの有無で、日なたでも一目で見分けられる）
 * 細い糸の先に点をたくさん並べる描き方はしない（集まると虫や胞子に見える）。
 */
// きらめき：先がすっと細くなる十字のひかり
const GLINT =
  'M50 16C51.1 40.5 59.5 48.9 84 50C59.5 51.1 51.1 59.5 50 84C48.9 59.5 40.5 51.1 16 50C40.5 48.9 48.9 40.5 50 16Z'

export default function Sprite() {
  return (
    <svg className="sprite" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="fgGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="fg-glow-0" />
          <stop offset="0.45" className="fg-glow-1" />
          <stop offset="1" className="fg-glow-2" />
        </radialGradient>
        <radialGradient id="fgCore" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="fg-core-0" />
          <stop offset="0.34" className="fg-core-1" />
          <stop offset="1" className="fg-core-2" />
        </radialGradient>
      </defs>

      <symbol id="fluff" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="48" fill="url(#fgGlow)" />
        <path d={GLINT} className="fl-glint" />
        <path
          d={GLINT}
          className="fl-glint fl-glint--b"
          transform="rotate(45 50 50) translate(50 50) scale(0.5) translate(-50 -50)"
        />
        <circle cx="50" cy="50" r="19" fill="url(#fgCore)" />
        <circle cx="50" cy="50" r="5.4" className="fl-orb" />
      </symbol>

      <symbol id="seed" viewBox="0 0 100 100">
        <path d={GLINT} className="sd-glint" transform="translate(50 50) scale(0.6) translate(-50 -50)" />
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
