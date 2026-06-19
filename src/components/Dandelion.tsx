interface Props {
  /** 取得済み（点灯）か */
  bloomed: boolean
  /** 綿毛の傘の本数 */
  spokes?: number
  className?: string
}

/**
 * スタンプの正体 = ひかりの綿毛。
 * 未取得: 眠った種（小さな芯と茎）。 取得済み: ひらいて光る綿毛。
 */
export default function Dandelion({ bloomed, spokes = 16, className }: Props) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-hidden="true">
      {bloomed ? (
        <g className="dl__bloom">
          {Array.from({ length: spokes }).map((_, i) => {
            const ang = (i / spokes) * Math.PI * 2
            const x2 = 50 + Math.cos(ang) * 30
            const y2 = 50 + Math.sin(ang) * 30
            const tx = 50 + Math.cos(ang) * 35
            const ty = 50 + Math.sin(ang) * 35
            return (
              <g key={i}>
                <line x1="50" y1="50" x2={x2} y2={y2} className="dl__spoke" />
                <circle cx={tx} cy={ty} r="2.2" className="dl__tuft" />
              </g>
            )
          })}
          <circle cx="50" cy="50" r="5.4" className="dl__core" />
        </g>
      ) : (
        <g className="dl__seed">
          <circle cx="50" cy="48" r="8.5" className="dl__seed-core" />
          <path d="M50 56 q 1 9 -2 16" className="dl__stem" fill="none" />
        </g>
      )}
    </svg>
  )
}
