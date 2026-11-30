import { useState } from 'react'
import { PUFF_CALYX, PUFF_STEM, puffHairs } from '../lib/puff'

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
const CY = 100

// 綿毛の毛: 中心から外へ すっと消える細いすじ（小さな印 #fluff とおなじ形）
const HAIR_LONG = puffHairs(0, 0, 40, 12, 67, 1.5, 0, 2.2)
const HAIR_SHORT = puffHairs(0, 0, 40, 12, 50, 1.7, 4.5, 1.9)
// 茎と がく: 小さな印の形を、そのまま大きくして使う
const STEM_AT = `translate(${CX} ${CY}) scale(2.4) translate(-50 -40)`

// まわりで ときどき またたく、小さな光（数は少なく、ばらばらに置く）
const SPARKS = [
  { x: 58, y: 44, r: 3.4, t: 'a' },
  { x: 176, y: 32, r: 2.6, t: 'b' },
  { x: 202, y: 80, r: 3, t: 'c' },
  { x: 190, y: 150, r: 3.6, t: 'a' },
  { x: 166, y: 176, r: 2.4, t: 'b' },
  { x: 72, y: 174, r: 3, t: 'c' },
  { x: 40, y: 132, r: 2.6, t: 'a' },
  { x: 30, y: 74, r: 2.2, t: 'b' },
  { x: 106, y: 18, r: 2.4, t: 'c' },
] as const

/**
 * 主役の一輪。スタンプ = ひかりの綿毛の、ひとつの灯り。
 * やわらかく透ける綿の玉と、うっすら見える毛のすじ、茎で描く。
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
          <radialGradient id="bfBall" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" className="fg-ball-0" />
            <stop offset="0.3" className="fg-ball-1" />
            <stop offset="0.62" className="fg-ball-2" />
            <stop offset="0.86" className="fg-ball-3" />
            <stop offset="1" className="fg-ball-4" />
          </radialGradient>
          <radialGradient id="bfSpark" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" className="bf-spark-0" />
            <stop offset="1" className="bf-spark-1" />
          </radialGradient>
        </defs>
        <g className="bf__head">
          <circle cx={CX} cy={CY} r="104" fill="url(#bfHalo)" className="bf__halo" />
          <g className="bf__halo">
            <g transform={STEM_AT}>
              <path d={PUFF_STEM} className="bf__stem" />
              <path d={PUFF_CALYX} className="bf__calyx" />
            </g>
          </g>
          <circle cx={CX} cy={CY} r="72" fill="url(#bfBall)" className="bf__halo" />
          <g className="bf__ring bf__ring--a">
            <path d={HAIR_LONG} transform={at} className="bf__hair" />
          </g>
          <g className="bf__ring bf__ring--b">
            <path d={HAIR_SHORT} transform={at} className="bf__hair bf__hair--b" />
          </g>
          <g className="bf__ring bf__ring--c">
            {SPARKS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="url(#bfSpark)" className={`bf__tw bf__tw--${s.t}`} />
            ))}
          </g>
          <circle cx={CX} cy={CY} r="22" fill="url(#bfBall)" className="bf__core" />
        </g>
        <g className="bf__bud">
          <g transform={STEM_AT}>
            <path d={PUFF_STEM} className="bf__stem" />
            <path d={PUFF_CALYX} className="bf__calyx" />
          </g>
          <circle cx={CX} cy={CY} r="53" className="bf__bud-ball" />
        </g>
      </svg>
    </div>
  )
}
