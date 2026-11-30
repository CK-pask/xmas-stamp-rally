/**
 * たんぽぽの綿毛の形（小さな印と、主役の一輪で おなじ形を使う）。
 * 100×100 の枠で、綿の玉の中心は (50, 40)。下に茎のぶんを空けている。
 * 細い糸の先に点を並べる描き方はしない（集まると虫や胞子に見える）。
 * 毛は、中心から外へ すっと消える細いすじだけ。
 */
export const PUFF_CX = 50
export const PUFF_CY = 40

const n1 = (v: number) => Math.round(v * 10) / 10

/** 中心から外へ向かう毛を ぐるりと並べた、ひとつづきの形（ぬりで描く）。 */
export function puffHairs(
  cx: number,
  cy: number,
  count: number,
  r0: number,
  r1: number,
  half: number,
  offsetDeg = 0,
  wobble = 0,
): string {
  // 長さを少しずつ変える（そろいすぎると歯車に見える）
  const steps = [0, 1, -1, 2, 0, -2, 1, -1]
  let d = ''
  for (let i = 0; i < count; i++) {
    const a = ((offsetDeg + (360 * i) / count) * Math.PI) / 180
    const ux = Math.sin(a)
    const uy = -Math.cos(a)
    const px = Math.cos(a)
    const py = Math.sin(a)
    const tip = r1 + steps[i % steps.length] * wobble
    const bx = cx + ux * r0
    const by = cy + uy * r0
    d += `M${n1(bx - px * half)} ${n1(by - py * half)}L${n1(cx + ux * tip)} ${n1(cy + uy * tip)}L${n1(bx + px * half)} ${n1(by + py * half)}Z`
  }
  return d
}

/** 長い毛と、あいだを埋める短い毛 */
export const PUFF_HAIR_LONG = puffHairs(PUFF_CX, PUFF_CY, 40, 5, 28, 0.62, 0, 0.9)
export const PUFF_HAIR_SHORT = puffHairs(PUFF_CX, PUFF_CY, 40, 5, 21, 0.7, 4.5, 0.8)

/** 茎と、玉の下の がく */
export const PUFF_STEM = 'M50 61.5C50.8 73 48.6 85 44.6 97'
export const PUFF_CALYX =
  'M44.6 59.4C47 62.6 53 62.6 55.4 59.4C54.6 64.4 52 66.6 50 66.6C48 66.6 45.4 64.4 44.6 59.4Z'
