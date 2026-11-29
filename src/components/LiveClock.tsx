import { useEffect, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * 秒まで動く「いま」の時計。
 * 動いていること自体が、写真（スクリーンショット）ではない証明になる。
 */
export default function LiveClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])
  return (
    <p className="clock">
      <span className="clock__date">
        {now.getMonth() + 1}月{now.getDate()}日
      </span>
      <time className="clock__time" dateTime={now.toISOString()}>
        {pad(now.getHours())}:{pad(now.getMinutes())}
        <span className="clock__sec" aria-hidden="true">
          :{pad(now.getSeconds())}
        </span>
      </time>
    </p>
  )
}

export function formatStamp(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
