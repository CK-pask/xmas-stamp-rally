import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ENABLED_SPOTS, PRIZE_LOCATION } from '../config/event'
import { useStampRally } from '../lib/useStampRally'
import { track } from '../lib/track'
import StampPod from '../components/StampPod'

export default function CardPage() {
  const { state } = useLocation() as { state?: { justSpot?: string } }
  const rally = useStampRally()
  const { acquiredCount, totalCount, requiredCount, remainingToClear, achieved } = rally
  const fired = useRef(false)

  useEffect(() => {
    if (fired.current) return
    fired.current = true
    track('stamp_card_view', { stamp_count: acquiredCount, required_count: requiredCount })
    // 初回マウント時の値で1回だけ送る
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const progressPct = Math.min(100, Math.round((acquiredCount / requiredCount) * 100))

  return (
    <div className="page page--card">
      <header className="cardhead">
        <Link to="/stamprally" className="backlink">
          ← トップへ
        </Link>
        <p className="cardhead__kicker">Stamp Card · No.001</p>
        <h1 className="cardhead__h">スタンプカード</h1>
        <p className="cardhead__sub">綿毛をひとつずつ灯し、夜のテラスを満たしましょう。</p>
      </header>

      <section className="progress">
        <div className="progress__row">
          <div className="progress__count">
            <span className="progress__now">{acquiredCount}</span>
            <span className="progress__sep">/</span>
            <span className="progress__total">{totalCount}</span>
            <span className="progress__unit">spots</span>
          </div>
          <span className="progress__label">progress</span>
        </div>
        <div
          className="meter"
          role="progressbar"
          aria-valuenow={acquiredCount}
          aria-valuemin={0}
          aria-valuemax={requiredCount}
          aria-label="達成までの進み具合"
        >
          <div className="meter__fill" style={{ width: `${progressPct}%` }} />
        </div>
        <p className="progress__msg">
          {achieved ? (
            <>達成しました。あとは景品交換へ。</>
          ) : (
            <>
              達成まであと <strong>{remainingToClear}</strong> つ
            </>
          )}
        </p>
      </section>

      {achieved && (
        <section className="cleared">
          <p className="cleared__badge">達成</p>
          <p className="cleared__text">
            おめでとうございます。{PRIZE_LOCATION}で景品と交換できます。
          </p>
          <Link to="/stamprally/complete" className="btn btn--primary">
            達成画面をひらく
          </Link>
        </section>
      )}

      <section className="grid" aria-label="スタンプ一覧">
        {ENABLED_SPOTS.map((spot) => (
          <StampPod
            key={spot.id}
            spot={spot}
            acquired={rally.isAcquired(spot.id)}
            justBloomed={state?.justSpot === spot.id}
          />
        ))}
      </section>

      <p className="card__hint">
        会場の各スポットでQRを読み取ると、綿毛がともります。
      </p>
    </div>
  )
}
