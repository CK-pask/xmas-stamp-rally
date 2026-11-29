import { EVENT_ID, STORAGE_KEY, STORAGE_VERSION } from '../config/event'

export interface StampData {
  version: string
  eventId: string
  /** 取得済みスポットIDのみ。名前・広告主名は保存しない（コードから解決する） */
  stamps: string[]
  firstAccessAt: string | null
  lastUpdatedAt: string | null
}

export function emptyData(): StampData {
  return {
    version: STORAGE_VERSION,
    eventId: EVENT_ID,
    stamps: [],
    firstAccessAt: null,
    lastUpdatedAt: null,
  }
}

// --- 保存領域の可用性チェック + メモリフォールバック ---
// Safari プライベートモード等で localStorage が例外を投げる場合がある。
// その場合はメモリ上だけで動かし、画面に「保存できません」と明示する。

const memoryStore: Record<string, string> = {}
let storageOk: boolean | null = null

export function storageAvailable(): boolean {
  if (storageOk !== null) return storageOk
  try {
    const k = '__xsr_probe__'
    window.localStorage.setItem(k, '1')
    window.localStorage.removeItem(k)
    storageOk = true
  } catch {
    storageOk = false
  }
  return storageOk
}

function rawGet(key: string): string | null {
  if (storageAvailable()) {
    try {
      const v = window.localStorage.getItem(key)
      if (v !== null) return v
      // localStorage に無ければ、書き込み失敗でメモリへ退避した値を補完する
    } catch {
      /* fall through to memory */
    }
  }
  return key in memoryStore ? memoryStore[key] : null
}

function rawSet(key: string, value: string): void {
  if (storageAvailable()) {
    try {
      window.localStorage.setItem(key, value)
      return
    } catch {
      /* fall through to memory */
    }
  }
  memoryStore[key] = value
}

function rawRemove(key: string): void {
  if (storageAvailable()) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* ignore */
    }
  }
  delete memoryStore[key]
}

/**
 * 保存データを読み込む。壊れている / 別イベント / 別スキーマは新規扱いにする。
 */
export function loadData(): StampData {
  const raw = rawGet(STORAGE_KEY)
  if (!raw) return emptyData()
  try {
    const parsed = JSON.parse(raw) as Partial<StampData>
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.stamps)) {
      return emptyData()
    }
    // 別イベントのデータが残っていたら混ぜず新規扱い
    if (parsed.eventId !== EVENT_ID) return emptyData()
    return {
      version: typeof parsed.version === 'string' ? parsed.version : STORAGE_VERSION,
      eventId: EVENT_ID,
      // 文字列のみ + 重複除去（壊れたデータで取得数が水増しされないように）
      stamps: Array.from(
        new Set(parsed.stamps.filter((s): s is string => typeof s === 'string')),
      ),
      firstAccessAt: typeof parsed.firstAccessAt === 'string' ? parsed.firstAccessAt : null,
      lastUpdatedAt: typeof parsed.lastUpdatedAt === 'string' ? parsed.lastUpdatedAt : null,
    }
  } catch {
    return emptyData()
  }
}

export function saveData(data: StampData): void {
  rawSet(STORAGE_KEY, JSON.stringify(data))
}

export function clearData(): void {
  rawRemove(STORAGE_KEY)
}

/**
 * その取得が、ブラウザの保存領域へ実際に書けているかを読み返して確かめる。
 * （メモリ退避で「灯ったのに残っていない」を、看板の前で気づけるようにする）
 */
export function isPersisted(spotId: string): boolean {
  if (!storageAvailable()) return false
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as Partial<StampData>
    return Array.isArray(parsed?.stamps) && parsed.stamps.includes(spotId)
  } catch {
    return false
  }
}

// --- 景品「交換済み」表示（任意機能 / 仕様 9-2）---
// 本体データを汚さないよう別キーに保持。サーバー保存はしない。
// 値は交換した時刻（ISO文字列）。旧版の '1' も「交換済み・時刻不明」として読む。
const REDEEMED_KEY = `${STORAGE_KEY}__redeemed`

export function getRedeemed(): boolean {
  return rawGet(REDEEMED_KEY) !== null
}
export function getRedeemedAt(): string | null {
  const v = rawGet(REDEEMED_KEY)
  if (!v || Number.isNaN(Date.parse(v))) return null
  return v
}
export function setRedeemed(value: boolean): void {
  if (value) rawSet(REDEEMED_KEY, new Date().toISOString())
  else rawRemove(REDEEMED_KEY)
}
