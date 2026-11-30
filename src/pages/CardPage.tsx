import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { COPY } from '../config/copy'
import { ENABLED_SPOTS, PRIZE_LOCATION } from '../config/event'
import { useStampRally } from '../lib/useStampRally'
import { track } from '../lib/track'
import Fluff from '../components/Fluff'
import Wreath from '../components/Wreath'
import Pips from '../components/Pips'
import { formatStamp } from '../components/LiveClock'

export default function CardPage() {
  const { state } = useLocation() as { state?: { justSpot?: string } }
  const rally = useStampRally()
  const {
    acquiredCount,
    totalCount,
    requiredCount,
    remainingToClear,
    achieved,
    redeemed,
    redeemedAt,
  } = rally
  const [selected, setSelected] = useState<string | null>(null)
  const fired = useRef(false)

  useEffect(() => {
    if (fired.current) return
    fired.current = true
    track('stamp_card_view', { stamp_count: acquiredCount, required_count: requiredCount })
    // 初回マウント時の値で1回だけ送る
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const picked = ENABLED_SPOTS.find((s) => s.id === selected)
  const canRedeem = achieved && !redeemed

  return (
    <main className={`page page--card ${achieved ? 'is-achieved' : ''}`}>
      <section className="stage stage--card">
        <header className="bar">
          <div className="bar__head">
            <p className="kicker" aria-hidden="true">
              stamp card
            </p>
            <h1 className="display bar__title">{COPY.cardTitle}</h1>
          </div>
          <Link to="/stamprally" className="bar__link">
            {COPY.howto}
          </Link>
        </header>

        <div className="panel cardpanel">
        <Wreath
          spots={ENABLED_SPOTS}
          isOn={rally.isAcquired}
          fresh={state?.justSpot}
          selected={selected}
          onSelect={setSelected}
          achieved={achieved}
          label={`${totalCount}ヶ所のうち${acquiredCount}つがともっています`}
        >
          {achieved ? (
            <>
              <strong className="display wc__word">{COPY.bloom}</strong>
              <span className="wc__k">{COPY.allLit}</span>
            </>
          ) : (
            <>
              <span className="wc__k">{COPY.remain[0]}</span>
              <strong className="num wc__n">{remainingToClear}</strong>
              <span className="wc__k">{COPY.remain[1]}で景品</span>
            </>
          )}
        </Wreath>

        <Pips count={acquiredCount} goal={requiredCount} fresh={!!state?.justSpot} />
        <p className="stage__sub stage__sub--cap">
          {picked ? (
            <>
              <b>{picked.name}</b>
              {rally.isAcquired(picked.id) ? 'ともっています' : (picked.hint ?? 'まだ ともっていません')}
            </>
          ) : (
            <>
              {requiredCount}ヶ所すべて集めたら達成、景品と交換
              <span className="stage__sub-note">輪のあかりを押すと、場所が見られます</span>
            </>
          )}
        </p>
        </div>
      </section>

      <section className={`sheet ${canRedeem ? 'sheet--action' : ''}`}>
        {canRedeem && (
          <div className="notice notice--win">
            <p className="notice__t">景品と交換できます</p>
            <p className="notice__d">交換場所：{PRIZE_LOCATION}</p>
          </div>
        )}
        {redeemed && (
          <div className="notice">
            <p className="notice__t">景品は交換ずみです</p>
            {redeemedAt && <p className="notice__d">{formatStamp(redeemedAt)}</p>}
          </div>
        )}

        <section className="panel panel--list">
        <p className="kicker" aria-hidden="true">
          lights of the garden
        </p>
        <h2 className="display h2">
          {totalCount}
          {COPY.spotsTitle}
        </h2>
        <ul className="rows">
          {ENABLED_SPOTS.map((spot) => {
            const on = rally.isAcquired(spot.id)
            const isSel = selected === spot.id
            return (
              <li
                key={spot.id}
                className={[
                  'row',
                  on ? 'is-on' : '',
                  state?.justSpot === spot.id ? 'is-fresh' : '',
                  isSel ? 'is-selected' : '',
                ]
                  .join(' ')
                  .trim()}
              >
                <button
                  type="button"
                  className="row__btn"
                  aria-pressed={isSel}
                  onClick={() => setSelected(isSel ? null : spot.id)}
                >
                  <span className={`row__ico ${spot.sponsorName ? 'row__ico--gold' : ''}`}>
                    <Fluff on={on} />
                  </span>
                  <span className="row__body">
                    <span className="row__name">
                      <span>{spot.name}</span>
                      {spot.sponsorName && <span className="row__tag">{spot.sponsorName}のあかり</span>}
                    </span>
                    {spot.hint && <span className="row__hint">{spot.hint}</span>}
                  </span>
                  <span className="row__state">{on ? 'ともった' : 'まだ'}</span>
                </button>
              </li>
            )
          })}
        </ul>
        </section>

        <p className="fine fine--center">
          会場のQRをスマホのカメラで読み取ると、あかりがともります。記録は、このスマホのこのブラウザに残ります。
        </p>
      </section>

      {canRedeem && (
        <div className="actionbar">
          <Link to="/stamprally/complete" className="btn btn--primary">
            ひきかえ券をひらく
          </Link>
        </div>
      )}
    </main>
  )
}
