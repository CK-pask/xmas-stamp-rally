// =============================================================
// イベント設定 — ここだけ編集すれば運用を切り替えられる単一ソース
// スポット追加 / 名称変更 / 達成条件変更はすべてこのファイルで完結する。
// =============================================================

export type SpotType = 'ad' | 'attraction' | 'area'

export interface Spot {
  /** QRページの末尾ID。/stamp/:id と一致させる（例: spot-1 → /stamp/spot-1） */
  id: string
  /** 画面表示名 */
  name: string
  /** 種別。広告(ad) / アトラクション(attraction) / エリア(area) */
  type: SpotType
  /** 広告主名（広告スポットのみ。なければ null で、札や金色の表示は出ない） */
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

/** 達成に必要なスタンプ数（有効スポット数以下にすること。全ヶ所を集めたら達成にするなら、有効スポット数と同じにする） */
export const REQUIRED_STAMP_COUNT = 6

/** 景品交換場所（トップ・達成画面で案内） */
export const PRIZE_LOCATION = 'あかりテラス内 景品交換所'

/** デモ操作パネルと画面内・計測ログを表示するか。本番は false にする */
export const DEMO_MODE = true

export const SPOTS: Spot[] = [
  { id: 'spot-1', name: 'スポット1', type: 'area', sponsorName: null, enabled: true, hint: '会場のQRを読み取ってください' },
  { id: 'spot-2', name: 'スポット2', type: 'area', sponsorName: null, enabled: true, hint: '会場のQRを読み取ってください' },
  { id: 'spot-3', name: 'スポット3', type: 'area', sponsorName: null, enabled: true, hint: '会場のQRを読み取ってください' },
  { id: 'spot-4', name: 'スポット4', type: 'area', sponsorName: null, enabled: true, hint: '会場のQRを読み取ってください' },
  { id: 'spot-5', name: 'スポット5', type: 'area', sponsorName: null, enabled: true, hint: '会場のQRを読み取ってください' },
  { id: 'spot-6', name: 'スポット6', type: 'area', sponsorName: null, enabled: true, hint: '会場のQRを読み取ってください' },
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
