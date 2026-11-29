import { useState } from 'react'

interface Props {
  /**
   * grow  … あかりが ともる（取得した瞬間）
   * still … ともった姿で、ゆっくり ゆれている（取得済み・トップ）
   * seed  … まだ ともっていない（読み取れなかった時など）
   */
  mode: 'grow' | 'still' | 'seed'
  /** 広告主スポットのあかり（金色） */
  gold?: boolean
  className?: string
}

const CX = 120
const CY = 118

// きらめき: 先がすっと細くなる十字のひかり（小さな印 #fluff とおなじ形）
const GLINT =
  'M0 -100C1.5 -14 14 -1.5 100 0C14 1.5 1.5 14 0 100C-1.5 14 -14 1.5 -100 0C-14 -1.5 -1.5 -14 0 -100Z'

// まわりで ときどき またたく、小さな光（数は少なく、ばらばらに置く）
const SPARKS = [
  { x: 58, y: 60, r: 3.4, t: 'a' },
  { x: 176, y: 48, r: 2.6, t: 'b' },
  { x: 202, y: 96, r: 3, t: 'c' },
  { x: 188, y: 172, r: 3.6, t: 'a' },
  { x: 150, y: 208, r: 2.4, t: 'b' },
  { x: 78, y: 196, r: 3, t: 'c' },
  { x: 38, y: 150, r: 2.6, t: 'a' },
  { x: 30, y: 90, r: 2.2, t: 'b' },
  { x: 106, y: 32, r: 2.4, t: 'c' },
] as const

/**
 * 主役のあかり。スタンプ = ひかりの綿毛の、ひとつの灯り。
 * やわらかい光の玉と、十字のきらめきだけで描く。
 * （細い糸の先に点をたくさん並べる描き方はしない。集まると虫や胞子に見える）
 * 動かすのは transform と opacity だけ。さわると ぷるん とゆれる。
 */
export default function BloomFlower({ mode, gold, className }: Props) {
  const [poke, setPoke] = useState(false)
  const at = `translate(${CX} ${CY})`

  return (
    <div
      className={[
        'bf',
        `bf--${mode}`,
        gold ? 'bf--gold' : '',
        poke ? 'is-poke' : '',
        className ?? '',
      ]
        .join(' ')
        .trim()}
      aria-hidden="true"
      onPointerDown={() => mode !== 'seed' && setPoke(true)}
      onAnimationEnd={(e) => {
        if (e.animationName === 'bfPoke') setPoke(false)
      }}
    >
      <svg viewBox="0 0 240 236" className="bf__svg" focusable="false">
        <defs>
          <radialGradient id="bfHalo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" className="bf-halo-0" />
            <stop offset="0.42" className="bf-halo-1" />
            <stop offset="0.74" className="bf-halo-2" />
            <stop offset="1" className="bf-halo-3" />
          </radialGradient>
          <radialGradient id="bfCoreGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" className="bf-core-0" />
            <stop offset="0.28" className="bf-core-1" />
            <stop offset="0.6" className="bf-core-2" />
            <stop offset="1" className="bf-core-3" />
          </radialGradient>
          <radialGradient id="bfSpark" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" className="bf-spark-0" />
            <stop offset="1" className="bf-spark-1" />
          </radialGradient>
          <radialGradient id="bfRay" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100">
            <stop offset="0" className="bf-ray-0" />
            <stop offset="0.32" className="bf-ray-1" />
            <stop offset="1" className="bf-ray-2" />
          </radialGradient>
        </defs>
        <g className="bf__head">
          <circle cx={CX} cy={CY} r="118" fill="url(#bfHalo)" className="bf__halo" />
          <g className="bf__ring bf__ring--a">
            <path d={GLINT} transform={at} fill="url(#bfRay)" />
          </g>
          <g className="bf__ring bf__ring--b">
            <path d={GLINT} transform={`${at} rotate(45) scale(0.46)`} fill="url(#bfRay)" className="bf__glint--b" />
          </g>
          <g className="bf__ring bf__ring--c">
            {SPARKS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="url(#bfSpark)" className={`bf__tw bf__tw--${s.t}`} />
            ))}
          </g>
          <circle cx={CX} cy={CY} r="46" fill="url(#bfCoreGlow)" className="bf__core" />
        </g>
        <g className="bf__bud">
          <path d={GLINT} transform={`${at} scale(0.6)`} className="bf__bud-glint" />
        </g>
      </svg>
    </div>
  )
}
