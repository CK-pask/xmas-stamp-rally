import type { ReactNode } from 'react'
import type { Spot } from '../config/event'

interface Props {
  spots: Spot[]
  isOn: (id: string) => boolean
  /** いま ともったばかりのスポット（ぽんと はずませる） */
  fresh?: string
  selected?: string | null
  onSelect?: (id: string) => void
  /** 目標の数に届いたか（輪が金色にかがやく） */
  achieved: boolean
  label: string
  /** 輪のまんなかに置く文字 */
  children: ReactNode
}

const C = 160
const R = 116
const LEAVES = 40

/**
 * スタンプカードの本体 =「あかりのリース」。
 * 場所は並びかえない（どこに何があったかを、子どもが覚えていられるように）。
 * 位置は SVG の属性で決めるので、スポットの数が変わっても輪になる。
 */
export default function Wreath({
  spots,
  isOn,
  fresh,
  selected,
  onSelect,
  achieved,
  label,
  children,
}: Props) {
  return (
    <div className={`wreath ${achieved ? 'is-achieved' : ''}`}>
      <svg viewBox="0 0 320 320" className="wreath__svg" role="img" aria-label={label}>
        <circle cx={C} cy={C} r={R} className="wr__glow" />
        <circle cx={C} cy={C} r={R} className="wr__line" />
        <g className="wr__leaves">
          {Array.from({ length: LEAVES }).map((_, i) => {
            const a = (i / LEAVES) * 360
            const rad = (a * Math.PI) / 180
            const r = R + (i % 2 === 0 ? 5 : -5)
            const x = C + Math.cos(rad) * r
            const y = C + Math.sin(rad) * r
            const tilt = a + 90 + (i % 2 === 0 ? 38 : -38)
            return (
              <path
                key={i}
                d="M0 9c5-5 5-13 0-18c-5 5-5 13 0 18z"
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})`}
                className={i % 3 === 0 ? 'wr__leaf wr__leaf--b' : 'wr__leaf'}
              />
            )
          })}
        </g>
        {spots.map((spot, i) => {
          const rad = ((i / spots.length) * 360 - 90) * (Math.PI / 180)
          const x = C + Math.cos(rad) * R
          const y = C + Math.sin(rad) * R
          const on = isOn(spot.id)
          return (
            <g
              key={spot.id}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              className={[
                'wpod',
                on ? 'is-on' : 'is-off',
                spot.sponsorName ? 'wpod--gold' : '',
                fresh === spot.id ? 'is-fresh' : '',
                selected === spot.id ? 'is-selected' : '',
              ]
                .join(' ')
                .trim()}
              onClick={() => onSelect?.(spot.id)}
            >
              <circle r="31" className="wpod__hit" />
              <g className="wpod__in">
                <circle r="23" className="wpod__disc" />
                {on ? (
                  <use href="#fluff" x="-31" y="-31" width="62" height="62" />
                ) : (
                  <use href="#seed" x="-27" y="-27" width="54" height="54" />
                )}
                {spot.sponsorName && (
                  <use href="#ribbon" x="-10" y="17" width="20" height="15" className="wpod__ribbon" />
                )}
              </g>
            </g>
          )
        })}
      </svg>
      <div className="wreath__center">{children}</div>
    </div>
  )
}
