// =============================================================
// イベント設定 — ここだけ編集すれば運用を切り替えられる単一ソース
// スポット追加 / 名称変更 / 達成条件変更はすべてこのファイルで完結する。
// =============================================================

export type SpotType = 'ad' | 'attraction' | 'area'

export interface Spot {
  /** QRページの末尾ID。/stamp/:id と一致させる（例: ad-a → /stamp/ad-a） */
  id: string
  /** 画面表示名 */
  name: string
  /** 種別。広告(ad) / アトラクション(attraction) / エリア(area) */
  type: SpotType
  /** 広告主名（広告スポットのみ。それ以外は null） */
  sponsorName: string | null
  /** 一時的に止めたい時は false にする（達成判定・カードから除外される） */
  enabled: boolean
  /** スポットの場所ヒント（任意・表示用） */
  hint?: string
}

/** 来場者に見せるイベント名 */
export const EVENT_NAME = 'ひかりの綿毛 クリスマスマーケット 2026'
/** 保存データに刻むイベントID。年度・イベントが変わったら変更する */
export const EVENT_ID = 'asaka_xmas_2026'
/** LocalStorage の保存キー */
export const STORAGE_KEY = 'asaka_xmas_stamp_rally_2026'
/** 保存データのスキーマ版 */
export const STORAGE_VERSION = '1.0'

/** 達成に必要なスタンプ数（有効スポット数以下にすること） */
export const REQUIRED_STAMP_COUNT = 5

/** 景品交換場所（トップ・達成画面で案内） */
export const PRIZE_LOCATION = 'あかりテラス内 景品交換所'

/** デモ操作パネルと画面内・計測ログを表示するか。本番は false にする */
export const DEMO_MODE = true

export const SPOTS: Spot[] = [
  { id: 'ad-a',      name: 'A社広告スポット',     type: 'ad',         sponsorName: 'A社', enabled: true, hint: 'ツリーハウス付近の装飾ブース' },
  { id: 'ad-b',      name: 'B社広告スポット',     type: 'ad',         sponsorName: 'B社', enabled: true, hint: 'メインゲートの光のアーチ' },
  { id: 'treehouse', name: 'ツリーハウス',         type: 'attraction', sponsorName: null,  enabled: true, hint: '広場中央の大きな木' },
  { id: 'theater',   name: '絵本シアター',         type: 'attraction', sponsorName: null,  enabled: true, hint: 'テント劇場の入口' },
  { id: 'food',      name: '飲食エリア',           type: 'area',       sponsorName: null,  enabled: true, hint: 'キッチンカーの並び' },
  { id: 'handmade',  name: 'ハンドメイドエリア',   type: 'area',       sponsorName: null,  enabled: true, hint: '手づくり市のテント' },
  { id: 'stage',     name: 'ステージ付近',         type: 'area',       sponsorName: null,  enabled: true, hint: '音楽ステージの前' },
  { id: 'prize',     name: '景品交換所付近',       type: 'area',       sponsorName: null,  enabled: true, hint: 'あかりテラスの受付' },
]

// ---- 派生ヘルパ ----

/** 有効なスポットのみ（達成判定・カード表示の対象） */
export const ENABLED_SPOTS = SPOTS.filter((s) => s.enabled)

export function getSpot(id: string | undefined): Spot | undefined {
  if (!id) return undefined
  return SPOTS.find((s) => s.id === id)
}

// 設定ミス（達成不能）の早期検知 — 開発時のみ
if (REQUIRED_STAMP_COUNT > ENABLED_SPOTS.length) {
  console.warn(
    `[stamp-rally] REQUIRED_STAMP_COUNT(${REQUIRED_STAMP_COUNT}) が有効スポット数(${ENABLED_SPOTS.length})を超えています。このままでは達成できません。`,
  )
}
