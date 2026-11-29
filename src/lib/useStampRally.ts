import { useSyncExternalStore } from 'react'
import {
  ENABLED_SPOTS,
  EVENT_ID,
  REQUIRED_STAMP_COUNT,
  STORAGE_VERSION,
} from '../config/event'
import {
  clearData,
  getRedeemed as readRedeemed,
  getRedeemedAt as readRedeemedAt,
  isPersisted,
  loadData,
  saveData,
  setRedeemed as writeRedeemed,
  storageAvailable,
  type StampData,
} from './storage'

// --- モジュールレベルの単一ストア（全ページで状態を共有） ---
let state: StampData = loadData()
const subscribers = new Set<() => void>()

function emit() {
  subscribers.forEach((fn) => fn())
}
function subscribe(fn: () => void) {
  subscribers.add(fn)
  return () => {
    subscribers.delete(fn)
  }
}
function getSnapshot() {
  return state
}
function nowIso() {
  return new Date().toISOString()
}

const enabledIds = ENABLED_SPOTS.map((s) => s.id)

/**
 * 保存領域の最新を取り込む。
 * QRは読むたびに新しいタブで開くので、前から開いていたカードは古いままになる。
 * 画面に戻ってきた時・別タブが書いた時に読み直して、数のずれをなくす。
 */
function syncFromStorage(): void {
  const latest = loadData()
  const merged = Array.from(new Set([...latest.stamps, ...state.stamps]))
  const changed =
    merged.length !== state.stamps.length || merged.some((id) => !state.stamps.includes(id))
  // 交換済みは別キーなので、変化の有無にかかわらず参照だけ更新して描き直す
  state = changed
    ? {
        ...state,
        stamps: merged,
        firstAccessAt: state.firstAccessAt ?? latest.firstAccessAt,
        lastUpdatedAt: latest.lastUpdatedAt ?? state.lastUpdatedAt,
      }
    : { ...state }
  emit()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', syncFromStorage)
  window.addEventListener('pageshow', syncFromStorage)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncFromStorage()
  })
}

/** 達成判定に数えられる取得済みスポット数（有効スポットのみ） */
export function validAcquiredCount(stamps: string[] = state.stamps): number {
  return stamps.filter((id) => enabledIds.includes(id)).length
}

export interface AddResult {
  /** 新規追加できたら true、すでに取得済みなら false */
  added: boolean
  /** この取得で「初めて達成条件を満たした」なら true */
  justCompleted: boolean
  /** ブラウザの保存領域に残せたか（読み返して確認）。false なら閉じると消える */
  saved: boolean
}

/** スタンプを追加する。冪等 — すでに取得済みなら何もしない。 */
export function addStamp(spotId: string): AddResult {
  // 最新の保存値を取り込む（別タブ・再起動で進んだ取得を取りこぼさない / 上書きしない）
  const latest = loadData()
  const merged = Array.from(new Set([...latest.stamps, ...state.stamps]))
  const firstAccessAt = state.firstAccessAt ?? latest.firstAccessAt

  if (merged.includes(spotId)) {
    // 取得済み。ただし別タブで増えていたら状態だけ同期しておく。
    if (merged.length !== state.stamps.length) {
      state = { ...state, stamps: merged, firstAccessAt }
      saveData(state)
      emit()
    }
    return { added: false, justCompleted: false, saved: isPersisted(spotId) }
  }

  const before = validAcquiredCount(merged)
  const counts = enabledIds.includes(spotId)
  const now = nowIso()
  state = {
    version: STORAGE_VERSION,
    eventId: EVENT_ID,
    stamps: [...merged, spotId],
    firstAccessAt: firstAccessAt ?? now,
    lastUpdatedAt: now,
  }
  saveData(state)
  emit()
  const after = before + (counts ? 1 : 0)
  return {
    added: true,
    justCompleted: before < REQUIRED_STAMP_COUNT && after >= REQUIRED_STAMP_COUNT,
    saved: isPersisted(spotId),
  }
}

export function resetStamps(): void {
  clearData()
  writeRedeemed(false)
  state = {
    version: STORAGE_VERSION,
    eventId: EVENT_ID,
    stamps: [],
    firstAccessAt: null,
    lastUpdatedAt: null,
  }
  emit()
}

export function markRedeemed(value: boolean): void {
  writeRedeemed(value)
  // redeemed は別キー保存だが、snapshot 参照を変えて再レンダーさせる
  state = { ...state }
  emit()
}

export interface RallyView {
  stamps: string[]
  acquiredCount: number
  totalCount: number
  requiredCount: number
  remainingToClear: number
  achieved: boolean
  redeemed: boolean
  /** 交換済みにした時刻（ISO）。旧データなどで不明なら null */
  redeemedAt: string | null
  /** 有効スポットをすべて灯したか（満開） */
  fullBloom: boolean
  /** 満開までの残り */
  remainingToFull: number
  isAcquired: (id: string) => boolean
  storageOk: boolean
  firstAccessAt: string | null
  lastUpdatedAt: string | null
}

export function useStampRally(): RallyView {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const acquiredCount = validAcquiredCount(snap.stamps)
  return {
    stamps: snap.stamps,
    acquiredCount,
    totalCount: ENABLED_SPOTS.length,
    requiredCount: REQUIRED_STAMP_COUNT,
    remainingToClear: Math.max(0, REQUIRED_STAMP_COUNT - acquiredCount),
    achieved: acquiredCount >= REQUIRED_STAMP_COUNT,
    redeemed: readRedeemed(),
    redeemedAt: readRedeemedAt(),
    fullBloom: acquiredCount >= ENABLED_SPOTS.length,
    remainingToFull: Math.max(0, ENABLED_SPOTS.length - acquiredCount),
    isAcquired: (id: string) => snap.stamps.includes(id),
    storageOk: storageAvailable(),
    firstAccessAt: snap.firstAccessAt,
    lastUpdatedAt: snap.lastUpdatedAt,
  }
}
