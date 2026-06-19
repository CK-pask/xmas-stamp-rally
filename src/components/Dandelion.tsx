interface Props {
  /** 取得済み（点灯）か */
  bloomed: boolean
  /** 綿毛の傘の本数 */
  spokes?: number
  className?: string
}

/**
 * スタンプの正体 = ひかりの綿毛。
 * 未取得: 眠った種（小さな芯と茎、霜のスパイク）。
 * 取得済み: ひらいて光る綿毛。傘ごとに小さな実と、内側に二重の芯。
 */
export default function Dandelion({ bloomed, spokes = 18, className }: Props) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-hidden="true">
      <defs>
        <radialGradient id="dlGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgba(255,247,224,0.85)" />
          <stop offset="0.4" stopColor="rgba(243,201,130,0.6)" />
          <stop offset="1" stopColor="rgba(243,201,130,0)" />
        </radialGradient>
        <radialGradient id="dlCore" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff7e0" />
          <stop offset="0.5" stopColor="#f3c982" />
          <stop offset="1" stopColor="#a76d2e" />
        </radialGradient>
      </defs>

      {bloomed ? (
        <g className="dl__bloom">
          {/* 中央の光のにじみ */}
          <circle cx="50" cy="50" r="34" fill="url(#dlGlow)" opacity="0.85" />

          {/* 傘の筋 */}
          {Array.from({ length: spokes }).map((_, i) => {
            const ang = (i / spokes) * Math.PI * 2
            const x2 = 50 + Math.cos(ang) * 32
            const y2 = 50 + Math.sin(ang) * 32
            const tx = 50 + Math.cos(ang) * 36
            const ty = 50 + Math.sin(ang) * 36
            const isLong = i % 3 === 0
            return (
              <g key={i}>
                <line
                  x1={50 + Math.cos(ang) * 8}
                  y1={50 + Math.sin(ang) * 8}
                  x2={x2}
                  y2={y2}
                  className={isLong ? 'dl__spoke dl__spoke--lit' : 'dl__spoke'}
                />
                <circle cx={tx} cy={ty} r={isLong ? 1.8 : 1.3} className="dl__tuft" />
              </g>
            )
          })}

          {/* 外側の細い装飾リング */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="rgba(243,201,130,0.18)"
            strokeWidth="0.5"
            strokeDasharray="1 3"
          />

          {/* 二重の芯 */}
          <circle cx="50" cy="50" r="9" className="dl__core-outer" />
          <circle cx="50" cy="50" r="5" fill="url(#dlCore)" />
          <circle cx="49" cy="48.5" r="1.6" fill="#fff7e0" opacity="0.9" />
        </g>
      ) : (
        <g className="dl__seed">
          {/* 霜のような細いスパイク（6本） */}
          {Array.from({ length: 6 }).map((_, i) => {
            const ang = (i / 6) * Math.PI * 2 - Math.PI / 2
            const x1 = 50 + Math.cos(ang) * 14
            const y1 = 50 + Math.sin(ang) * 14
            const x2 = 50 + Math.cos(ang) * 22
            const y2 = 50 + Math.sin(ang) * 22
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="rgba(244,232,200,0.22)"
                strokeWidth="0.7"
                strokeLinecap="round"
              />
            )
          })}
          <circle cx="50" cy="48" r="10" className="dl__seed-core" />
          <circle cx="50" cy="48" r="5" className="dl__seed-inner" />
          <path d="M50 58 q 1 9 -2 16" className="dl__stem" fill="none" />
        </g>
      )}
    </svg>
  )
}
