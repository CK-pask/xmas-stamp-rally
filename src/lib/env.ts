/**
 * LINE や Instagram などの「アプリの中のブラウザ」で開かれているか。
 * そこで取ったスタンプは Safari / Chrome とは別の場所に保存され、記録が分かれてしまう。
 * LINE は QR のURLに ?openExternalBrowser=1 を付ければ標準ブラウザで開く（QR一覧で付与）。
 */
export function inAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return /\bLine\/|Instagram|FBAN|FBAV|FB_IAB|Twitter|TikTok|MicroMessenger/i.test(
    navigator.userAgent || '',
  )
}

/** 対応端末だけ、短く振動させる（iPhone は非対応なので、見た目の光で代える） */
export function tick(ms = 18): void {
  try {
    // 画面にまだ触れていない時はブラウザが止めるので、呼ばない（警告を出さない）
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
    if (ua && !ua.hasBeenActive) return
    navigator.vibrate?.(ms)
  } catch {
    /* noop */
  }
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
