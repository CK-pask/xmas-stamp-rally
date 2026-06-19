/**
 * 全画面の上部に吊るす「ひかりの綿毛キャノピー」。
 * リファレンス（あかりテラスの白い球体ランタン）に近づけ、
 * 提灯ではなく綿毛そのものが鈴なりに灯る天蓋として表現する。
 *
 * 構成:
 *   1. クリームの布ドレープ（2層）
 *   2. 数十本の細い吊り糸
 *   3. 白く光る綿毛の球（12個・サイズ/高さ違い）
 *   4. 中央にクリスマスの星（トリ）
 *
 * SVG のみ／装飾のみ／フォーカス不可。
 */
export default function DandelionCanopy() {
  // 綿毛の配置。x: viewBox 0..760。y: 吊り糸の長さ。size: 半径。
  const puffs: { x: number; y: number; size: number; bright: number }[] = [
    { x: 56,  y: 40, size: 18, bright: 0.95 },
    { x: 130, y: 56, size: 13, bright: 0.85 },
    { x: 198, y: 36, size: 22, bright: 1.0  },
    { x: 270, y: 60, size: 14, bright: 0.9  },
    { x: 332, y: 44, size: 19, bright: 0.95 },
    { x: 408, y: 70, size: 16, bright: 0.9  },
    { x: 470, y: 38, size: 24, bright: 1.0  },
    { x: 548, y: 58, size: 15, bright: 0.85 },
    { x: 612, y: 42, size: 20, bright: 0.95 },
    { x: 684, y: 64, size: 14, bright: 0.9  },
    { x: 38,  y: 78, size: 11, bright: 0.8  },
    { x: 720, y: 82, size: 11, bright: 0.8  },
  ]

  return (
    <div className="canopy" aria-hidden="true">
      <svg
        className="canopy__svg"
        viewBox="0 0 760 150"
        preserveAspectRatio="xMidYMin meet"
      >
        <defs>
          {/* 布ドレープのグラデーション */}
          <linearGradient id="drape" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(255,247,224,0.18)" />
            <stop offset="1" stopColor="rgba(255,247,224,0)" />
          </linearGradient>
          {/* 綿毛の中心の光（純白〜シャンパン） */}
          <radialGradient id="puffCore" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0"   stopColor="rgba(255,255,255,1)" />
            <stop offset="0.45" stopColor="rgba(255,247,224,0.92)" />
            <stop offset="1"   stopColor="rgba(243,201,130,0)" />
          </radialGradient>
          {/* 綿毛のにじむハロー */}
          <radialGradient id="puffBloom" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="rgba(255,247,224,0.55)" />
            <stop offset="0.45" stopColor="rgba(255,233,180,0.18)" />
            <stop offset="1" stopColor="rgba(255,233,180,0)" />
          </radialGradient>
          {/* 星の塗り */}
          <radialGradient id="starGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="rgba(255,255,255,0.7)" />
            <stop offset="1" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>

        {/* === 1. 布ドレープ（背景奥のクリーム） === */}
        <path
          d="M -20,0 L -20,14
             Q 90,42 180,14
             Q 270,40 360,18
             Q 450,42 540,16
             Q 630,40 720,18
             Q 770,32 780,14
             L 780,0 Z"
          fill="url(#drape)"
        />
        <path
          d="M -20,0 L -20,8
             Q 110,30 220,10
             Q 330,32 440,12
             Q 550,32 660,12
             Q 740,24 780,8
             L 780,0 Z"
          fill="rgba(255,247,224,0.1)"
        />

        {/* === 2. 中央のクリスマスの星（てっぺん）=== */}
        <g transform="translate(380, 18)">
          <circle r="14" fill="url(#starGlow)" />
          <path
            d="M 0,-7 L 1.6,-2.2 L 6.5,-2 L 2.5,1 L 4,6 L 0,3 L -4,6 L -2.5,1 L -6.5,-2 L -1.6,-2.2 Z"
            fill="#fff7e0"
            stroke="rgba(243,201,130,0.7)"
            strokeWidth="0.4"
            strokeLinejoin="round"
          />
        </g>

        {/* === 3. 各綿毛 === */}
        {puffs.map((p, i) => {
          const spokes = p.size > 17 ? 24 : 18
          return (
            <g key={i}>
              {/* 吊り糸 */}
              <line
                x1={p.x}
                y1={0}
                x2={p.x}
                y2={p.y - p.size * 0.6}
                stroke="rgba(255,247,224,0.25)"
                strokeWidth="0.5"
              />
              {/* 大きく広がるにじみ */}
              <circle
                cx={p.x}
                cy={p.y}
                r={p.size * 2.4}
                fill="url(#puffBloom)"
                opacity={p.bright}
              />
              {/* 綿毛の穂先（小さな点） */}
              {Array.from({ length: spokes }).map((_, j) => {
                const ang = (j / spokes) * Math.PI * 2
                const len = p.size * (0.85 + ((j * 7) % 5) * 0.04) // 微妙に長さを変える
                const tx = p.x + Math.cos(ang) * len
                const ty = p.y + Math.sin(ang) * len
                return (
                  <g key={j}>
                    <line
                      x1={p.x + Math.cos(ang) * p.size * 0.18}
                      y1={p.y + Math.sin(ang) * p.size * 0.18}
                      x2={tx}
                      y2={ty}
                      stroke="rgba(255,247,224,0.55)"
                      strokeWidth="0.35"
                      opacity={p.bright}
                    />
                    <circle cx={tx} cy={ty} r="0.6" fill="#fff7e0" opacity={p.bright} />
                  </g>
                )
              })}
              {/* 中心の白い芯 */}
              <circle
                cx={p.x}
                cy={p.y}
                r={p.size * 0.42}
                fill="url(#puffCore)"
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={p.size * 0.18}
                fill="#ffffff"
                opacity="0.95"
              />
            </g>
          )
        })}

        {/* === 4. 散らばる種（飛んでる粒）=== */}
        {[
          { x: 100, y: 110, r: 1.0 },
          { x: 248, y: 124, r: 0.8 },
          { x: 360, y: 116, r: 0.9 },
          { x: 502, y: 126, r: 0.8 },
          { x: 644, y: 112, r: 1.0 },
        ].map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#fff7e0"
            opacity="0.7"
          />
        ))}
      </svg>
    </div>
  )
}
