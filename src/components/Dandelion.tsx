interface Props {
  /** 取得済み（点灯）か */
  bloomed: boolean
  /** 綿毛の傘の本数 */
  spokes?: number
  className?: string
}

/**
 * スタンプの正体 = ひかりの綿毛。
 * 未取得: 眠った種（小さな芯と茎、雪の結晶ふうの細い枝）。
 * 取得済み: ひらいて光る綿毛。穂先に微妙な揺らぎ、周囲に飛んでいく3粒の種。
 */
export default function Dandelion({ bloomed, spokes = 22, className }: Props) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-hidden="true">
      <defs>
        <radialGradient id="dlGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgba(255,255,255,0.9)" />
          <stop offset="0.4" stopColor="rgba(255,247,224,0.6)" />
          <stop offset="1" stopColor="rgba(255,233,180,0)" />
        </radialGradient>
        <radialGradient id="dlCore" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#fff7e0" />
          <stop offset="1" stopColor="#f3c982" />
        </radialGradient>
      </defs>

      {bloomed ? (
        <g className="dl__bloom">
          {/* 中央の光のにじみ */}
          <circle cx="50" cy="50" r="36" fill="url(#dlGlow)" opacity="0.9" />

          {/* 穂先（不規則に揺らぐ長さ・先端の小さな種付き） */}
          {Array.from({ length: spokes }).map((_, i) => {
            const ang = (i / spokes) * Math.PI * 2
            // 決定的な微小ゆらぎ
            const jitter = ((i * 17) % 7) * 0.6 - 1.8
            const baseLen = 30 + jitter
            const x1 = 50 + Math.cos(ang) * 7
            const y1 = 50 + Math.sin(ang) * 7
            const x2 = 50 + Math.cos(ang) * baseLen
            const y2 = 50 + Math.sin(ang) * baseLen
            const tipX = 50 + Math.cos(ang) * (baseLen + 3)
            const tipY = 50 + Math.sin(ang) * (baseLen + 3)
            const r = ((i * 11) % 5 === 0) ? 1.6 : 1.1
            return (
              <g key={i}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="dl__spoke" />
                <circle cx={tipX} cy={tipY} r={r} className="dl__tuft" />
              </g>
            )
          })}

          {/* 外側の細い装飾リング（霜のような点線） */}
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
          <circle cx="48.5" cy="48.5" r="1.8" fill="#ffffff" opacity="0.95" />

          {/* 飛んでいく種（3粒） */}
          <g className="dl__seeds">
            <g opacity="0.85">
              <line x1="78" y1="22" x2="84" y2="16" stroke="rgba(255,247,224,0.6)" strokeWidth="0.6" strokeLinecap="round" />
              <circle cx="85" cy="15" r="1.2" fill="#fff7e0" />
            </g>
            <g opacity="0.7">
              <line x1="22" y1="78" x2="14" y2="86" stroke="rgba(255,247,224,0.5)" strokeWidth="0.5" strokeLinecap="round" />
              <circle cx="13" cy="87" r="1" fill="#fff7e0" />
            </g>
            <g opacity="0.8">
              <line x1="80" y1="76" x2="88" y2="82" stroke="rgba(255,247,224,0.55)" strokeWidth="0.55" strokeLinecap="round" />
              <circle cx="89" cy="83" r="1.1" fill="#fff7e0" />
            </g>
          </g>
        </g>
      ) : (
        <g className="dl__seed">
          {/* 霜のような細いスパイク（6本・少し長め） */}
          {Array.from({ length: 6 }).map((_, i) => {
            const ang = (i / 6) * Math.PI * 2 - Math.PI / 2
            const x1 = 50 + Math.cos(ang) * 14
            const y1 = 48 + Math.sin(ang) * 14
            const x2 = 50 + Math.cos(ang) * 24
            const y2 = 48 + Math.sin(ang) * 24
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
