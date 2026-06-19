/**
 * 全画面の上部に吊るす、提灯のガーランド。
 * 「あかりテラスの下にいる」気分を画面全体に与える、署名的な装飾。
 * SVG のみ／装飾のみ／フォーカス不可。
 */
export default function LanternGarland() {
  type Shade = 'warm' | 'pale' | 'amber'
  // x: 0–760 のviewBox上の位置
  // size: ランタン本体の横半径（rx）
  // hangを変えてリズム
  const lanterns: { x: number; size: number; hang: number; shade: Shade }[] = [
    { x: 80,  size: 18, hang: 18, shade: 'warm' },
    { x: 195, size: 16, hang: 12, shade: 'pale' },
    { x: 320, size: 22, hang: 24, shade: 'amber' },
    { x: 440, size: 17, hang: 16, shade: 'warm' },
    { x: 560, size: 20, hang: 22, shade: 'pale' },
    { x: 680, size: 16, hang: 14, shade: 'amber' },
  ]

  const shadeFill: Record<Shade, string> = {
    warm: 'url(#lanWarm)',
    pale: 'url(#lanPale)',
    amber: 'url(#lanAmber)',
  }

  // 紐は左20→右740にかけて、中央で約34まで垂れる
  const lineStart = 20
  const lineEnd = 740
  const sag = 30
  const lineY = (x: number) => {
    const t = (x - lineStart) / (lineEnd - lineStart)
    return 12 + sag * 4 * t * (1 - t)
  }

  return (
    <div className="garland" aria-hidden="true">
      <svg
        className="garland__svg"
        viewBox="0 0 760 132"
        preserveAspectRatio="xMidYMin meet"
      >
        <defs>
          <linearGradient id="lanLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="rgba(217,164,92,0)" />
            <stop offset="0.08" stopColor="rgba(217,164,92,0.7)" />
            <stop offset="0.5" stopColor="rgba(243,201,130,0.95)" />
            <stop offset="0.92" stopColor="rgba(217,164,92,0.7)" />
            <stop offset="1" stopColor="rgba(217,164,92,0)" />
          </linearGradient>
          <radialGradient id="lanWarm" cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor="#fff7e0" />
            <stop offset="0.45" stopColor="#f3c982" />
            <stop offset="1" stopColor="#a76d2e" />
          </radialGradient>
          <radialGradient id="lanPale" cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor="#fff7e0" />
            <stop offset="0.5" stopColor="#f1e4c1" />
            <stop offset="1" stopColor="#9c7a3a" />
          </radialGradient>
          <radialGradient id="lanAmber" cx="0.5" cy="0.45" r="0.5">
            <stop offset="0" stopColor="#ffe7b3" />
            <stop offset="0.45" stopColor="#ff9a55" />
            <stop offset="1" stopColor="#7a3a14" />
          </radialGradient>
          <radialGradient id="lanBloom" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="rgba(243,201,130,0.42)" />
            <stop offset="1" stopColor="rgba(243,201,130,0)" />
          </radialGradient>
        </defs>

        {/* 吊り紐：たわむ放物線 */}
        <path
          d={`M${lineStart},12 Q ${(lineStart + lineEnd) / 2},${12 + sag} ${lineEnd},12`}
          fill="none"
          stroke="url(#lanLine)"
          strokeWidth="1.6"
        />

        {lanterns.map((l, i) => {
          const y = lineY(l.x)
          const bodyTop = y + l.hang
          const rx = l.size
          const ry = l.size * 1.2
          return (
            <g key={i}>
              {/* 吊り糸 */}
              <line
                x1={l.x}
                y1={y}
                x2={l.x}
                y2={bodyTop - 1}
                stroke="rgba(217,164,92,0.6)"
                strokeWidth="1"
              />
              {/* 光のにじみ */}
              <circle
                cx={l.x}
                cy={bodyTop + ry}
                r={ry * 1.8}
                fill="url(#lanBloom)"
              />
              {/* 上キャップ */}
              <rect
                x={l.x - rx * 0.78}
                y={bodyTop - 2.4}
                width={rx * 1.56}
                height={3.4}
                rx={1}
                fill="#a76d2e"
              />
              {/* 本体 */}
              <ellipse
                cx={l.x}
                cy={bodyTop + ry}
                rx={rx}
                ry={ry}
                fill={shadeFill[l.shade]}
              />
              {/* 紙の輪 */}
              <ellipse
                cx={l.x}
                cy={bodyTop + ry * 0.55}
                rx={rx * 0.96}
                ry={ry * 0.05}
                fill="none"
                stroke="rgba(122,58,20,0.25)"
                strokeWidth="0.6"
              />
              <ellipse
                cx={l.x}
                cy={bodyTop + ry * 1.45}
                rx={rx * 0.96}
                ry={ry * 0.05}
                fill="none"
                stroke="rgba(122,58,20,0.25)"
                strokeWidth="0.6"
              />
              {/* ハイライト */}
              <ellipse
                cx={l.x - rx * 0.32}
                cy={bodyTop + ry * 0.78}
                rx={rx * 0.3}
                ry={ry * 0.55}
                fill="rgba(255,247,224,0.42)"
              />
              {/* 下キャップ */}
              <rect
                x={l.x - rx * 0.65}
                y={bodyTop + ry * 2 - 0.5}
                width={rx * 1.3}
                height={2.6}
                rx={0.8}
                fill="#a76d2e"
              />
              {/* 房 */}
              <line
                x1={l.x}
                y1={bodyTop + ry * 2 + 2}
                x2={l.x}
                y2={bodyTop + ry * 2 + 7}
                stroke="#d9a45c"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}
