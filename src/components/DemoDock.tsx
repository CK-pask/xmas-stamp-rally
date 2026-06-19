import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SPOTS } from '../config/event'
import { getRecentLogs, subscribeLogs, type TrackedLog } from '../lib/track'
import { resetStamps } from '../lib/useStampRally'

/**
 * デモ専用ドック（本番は DEMO_MODE=false で非表示）。
 * - QRの代わりに各スポットを「読み取る」
 * - スタンプのリセット / QR一覧へ
 * - 計測イベントのライブログ
 */
export default function DemoDock() {
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const [logs, setLogs] = useState<TrackedLog[]>(getRecentLogs())

  useEffect(() => subscribeLogs(() => setLogs(getRecentLogs())), [])

  return (
    <div className={`dock ${open ? 'dock--open' : ''}`}>
      <button
        className="dock__toggle"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        {open ? '× デモ操作を閉じる' : 'デモ操作 / 計測ログ'}
      </button>

      {open && (
        <div className="dock__body">
          <p className="dock__note">
            QRの代わりに各スポットを読み取る（本番では <code>DEMO_MODE=false</code>）。
          </p>

          <div className="dock__spots">
            {SPOTS.map((s) => (
              <button key={s.id} className="dock__chip" onClick={() => nav(`/stamp/${s.id}`)}>
                {s.name}
              </button>
            ))}
            <button
              className="dock__chip dock__chip--bad"
              onClick={() => nav('/stamp/unknown-x')}
            >
              存在しないID
            </button>
          </div>

          <div className="dock__row">
            <button className="dock__btn" onClick={() => resetStamps()}>
              スタンプをリセット
            </button>
            <button className="dock__btn" onClick={() => nav('/stamprally/qr')}>
              QR一覧を見る
            </button>
          </div>

          <div className="dock__logs">
            <div className="dock__logs-h">計測イベント（新しい順）</div>
            {logs.length === 0 ? (
              <div className="dock__empty">まだイベントはありません</div>
            ) : (
              logs.map((l) => (
                <div className="dock__log" key={l.id}>
                  <span className="dock__ev">{l.event}</span>
                  <span className="dock__pa">
                    {Object.entries(l.params)
                      .map(([k, v]) => `${k}=${v}`)
                      .join('  ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
