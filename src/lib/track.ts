import { DEMO_MODE } from '../config/event'

// 仕様 7-1 の計測イベント（この6種のみが正規）
export type TrackEvent =
  | 'stamp_page_view' // スポットQRページ表示時
  | 'stamp_acquired' // 未取得スタンプを新規取得した時
  | 'stamp_duplicate' // 既に取得済みのQRを再度開いた時
  | 'stamp_card_view' // スタンプカード表示時
  | 'stamp_complete' // 達成条件を満たした「瞬間」（初回のみ）
  | 'prize_screen_view' // 景品交換案内（達成画面）表示時

export interface TrackedLog {
  id: number
  event: TrackEvent
  params: Record<string, unknown>
  at: string
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

// --- デモ用 計測ログバス（画面にイベントを表示するため） ---
type Listener = (log: TrackedLog) => void
const listeners = new Set<Listener>()
const recent: TrackedLog[] = []
let logSeq = 0

export function subscribeLogs(fn: Listener): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
export function getRecentLogs(): TrackedLog[] {
  return recent.slice()
}

/**
 * GTM(dataLayer) と GA4(gtag) の両方へ送信する。
 * どちらも未定義でも決して例外を投げない（来場者の体験を止めない）。
 */
export function track(event: TrackEvent, params: Record<string, unknown> = {}): void {
  try {
    window.dataLayer?.push({ event, ...params })
  } catch {
    /* noop */
  }
  try {
    window.gtag?.('event', event, params)
  } catch {
    /* noop */
  }

  if (DEMO_MODE) {
    const log: TrackedLog = { id: ++logSeq, event, params, at: new Date().toISOString() }
    recent.unshift(log)
    if (recent.length > 30) recent.pop()
    listeners.forEach((l) => l(log))
    console.log('[track]', event, params)
  }
}
