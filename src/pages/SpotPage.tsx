import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { COPY } from '../config/copy'
import { getSpot, PRIZE_LOCATION, REQUIRED_STAMP_COUNT } from '../config/event'
import { inAppBrowser, tick } from '../lib/env'
import { addStamp, useStampRally } from '../lib/useStampRally'
import { track } from '../lib/track'
import BloomFlower from '../components/BloomFlower'
import Burst from '../components/Burst'
import Pips from '../components/Pips'

type Status = 'acquired' | 'duplicate' | 'invalid' | 'disabled'

interface Outcome {
  status: Status
  /** この取得で、はじめて達成した */
  justCompleted: boolean
  /** ブラウザに残せた（読み返して確認ずみ） */
  saved: boolean
}

export default function SpotPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const rally = useStampRally()

  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const processed = useRef<string | null>(null)
  const headRef = useRef<HTMLHeadingElement>(null)

  // --- スタンプ取得処理（スポットIDごとに1回だけ） ---
  useEffect(() => {
    if (!id || processed.current === id) return
    processed.current = id

    const spot = getSpot(id)
    if (!spot) {
      setOutcome({ status: 'invalid', justCompleted: false, saved: true })
      return
    }
    if (!spot.enabled) {
      setOutcome({ status: 'disabled', justCompleted: false, saved: true })
      return
    }

    track('stamp_page_view', {
      spot_id: spot.id,
      spot_name: spot.name,
      spot_type: spot.type,
      sponsor_name: spot.sponsorName ?? '',
    })

    const result = addStamp(spot.id)
    if (result.added) {
      track('stamp_acquired', {
        spot_id: spot.id,
        spot_name: spot.name,
        spot_type: spot.type,
        sponsor_name: spot.sponsorName ?? '',
      })
      if (result.justCompleted) {
        track('stamp_complete', {
          stamp_count: REQUIRED_STAMP_COUNT,
          required_count: REQUIRED_STAMP_COUNT,
        })
      }
      setOutcome({ status: 'acquired', justCompleted: result.justCompleted, saved: result.saved })
    } else {
      track('stamp_duplicate', { spot_id: spot.id, spot_name: spot.name })
      setOutcome({ status: 'duplicate', justCompleted: false, saved: result.saved })
    }
  }, [id])

  const status = outcome?.status ?? null

  // 結果が決まったら、読み上げと振動で知らせる
  useEffect(() => {
    if (!outcome) return
    headRef.current?.focus()
    if (outcome.status !== 'acquired') return
    // 綿毛がひらく瞬間に合わせる。達成のときは長めに2回。
    const t = window.setTimeout(() => tick(outcome.justCompleted ? 60 : 18), 380)
    return () => window.clearTimeout(t)
  }, [outcome])

  // スマホをしまった（画面が隠れた）ら、そっとスタンプカードへ移しておく。
  // 秒読みで急がせない。次にひらいた時はカードが出て、
  // 同じQRページが読み直されて表示数や重複が水増しされることもない。
  useEffect(() => {
    if (status !== 'acquired' && status !== 'duplicate') return
    const shownAt = Date.now()
    const onHide = () => {
      if (document.visibilityState === 'hidden' && Date.now() - shownAt > 1500) {
        nav('/stamprally/card', { replace: true, state: { justSpot: id } })
      }
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [status, id, nav])

  const spot = getSpot(id)

  if (status === 'invalid' || status === 'disabled') {
    return (
      <main className="page page--spot">
        <section className="stage stage--spot stage--dim">
          {status === 'disabled' && <p className="display spot__name">{spot?.name}</p>}
          <BloomFlower mode="seed" className="spot__flower" />
        </section>
        <section className="sheet sheet--action">
          <div className="panel panel--result">
            <h1 className="display h1" ref={headRef} tabIndex={-1}>
              {status === 'invalid' ? (
                <>
                  <span className="nw">このQRは</span>
                  <span className="nw">読み取れませんでした</span>
                </>
              ) : (
                COPY.resting
              )}
            </h1>
            <p className="lede">
              {status === 'invalid' ? (
                <>
                  <span className="nw">このスタンプラリーのQRかどうか、</span>
                  <span className="nw">看板をもう一度</span>
                  <span className="nw">たしかめてください。</span>
                </>
              ) : (
                <>
                  <span className="nw">ほかの場所のQRを、</span>
                  <span className="nw">さがしてみてください。</span>
                </>
              )}
            </p>
          </div>
        </section>
        <div className="actionbar">
          <Link to="/stamprally/card" className="btn btn--primary" replace>
            スタンプカードを見る
          </Link>
        </div>
      </main>
    )
  }

  if (!outcome || !spot) {
    // 取得処理の前の一瞬。夜の窓だけ見せておく。
    return (
      <main className="page page--spot">
        <section className="stage stage--spot" />
        <section className="sheet" />
      </main>
    )
  }

  const acquired = status === 'acquired'
  const { acquiredCount, requiredCount, remainingToClear, remainingToFull, achieved, fullBloom } =
    rally
  const sea = outcome.justCompleted
  const first = acquired && acquiredCount === 1

  let headline: string = COPY.lit
  if (!acquired) headline = COPY.already
  else if (sea) headline = `${requiredCount}${COPY.five}`
  else if (fullBloom) headline = COPY.full

  return (
    <main className={`page page--spot ${sea ? 'is-sea' : ''}`}>
      <section className={`stage stage--spot ${acquired ? 'is-lit' : ''}`}>
        <p className="kicker" aria-hidden="true">
          {acquired ? 'a new light' : 'already glowing'}
        </p>
        <p className="display spot__name">{spot.name}</p>
        <BloomFlower
          key={spot.id}
          mode={acquired ? 'grow' : 'still'}
          gold={!!spot.sponsorName}
          className="spot__flower"
        />
        {acquired && <Burst kind="bloom" />}
        {spot.sponsorName && (
          <p className="sponsor">
            <svg viewBox="0 0 24 18" className="sponsor__ribbon" aria-hidden="true" focusable="false">
              <use href="#ribbon" />
            </svg>
            <span>
              このあかりは <b>{spot.sponsorName}</b> がともしています
            </span>
          </p>
        )}
      </section>

      <section className={`sheet ${achieved && !rally.redeemed ? 'sheet--action2' : 'sheet--action'}`}>
        <div className="panel panel--result">
        <h1 className="display h1" ref={headRef} tabIndex={-1}>
          {headline}
        </h1>

        {achieved ? (
          <div className="result">
            {sea && <Pips count={acquiredCount} goal={requiredCount} fresh />}
            {sea || !rally.redeemed ? (
              <p className="result__big">景品と交換できます</p>
            ) : null}
            {sea && <p className="result__sub">交換場所：{PRIZE_LOCATION}</p>}
            {!sea && !fullBloom && <p className="result__sub">のこり{remainingToFull}つで満開です。</p>}
            {!sea && fullBloom && acquired && (
              <p className="result__sub">会場のあかりが、ぜんぶともりました。</p>
            )}
          </div>
        ) : (
          <div className="result">
            <p className="remain">
              <span>{COPY.remain[0]}</span>
              <strong className="num">{remainingToClear}</strong>
              <span>{COPY.remain[1]}で景品</span>
            </p>
            <Pips count={acquiredCount} goal={requiredCount} fresh={acquired} />
            {first && (
              <p className="result__sub">
                はじめてのあかりです。会場のQRを、どこでも{requiredCount}
                つ読み取ると景品と交換できます。
              </p>
            )}
          </div>
        )}
        </div>

        {!outcome.saved && (
          <p className="alert" role="alert">
            このブラウザは記録を残せません（プライベートブラウズなど）。ふつうのSafariやChromeで、もう一度このQRを読み取ってください。
          </p>
        )}
        {outcome.saved && inAppBrowser() && (
          <p className="alert alert--soft">
            アプリの中のブラウザでひらいています。記録が分かれないよう、次からもスマホのカメラで読み取ってください。
          </p>
        )}
      </section>

      <div className="actionbar">
        {achieved && !rally.redeemed ? (
          <>
            <Link to="/stamprally/complete" className="btn btn--primary" replace>
              ひきかえ券をひらく
            </Link>
            <Link to="/stamprally/card" state={{ justSpot: id }} className="btn btn--quiet" replace>
              スタンプカードを見る
            </Link>
          </>
        ) : (
          <Link to="/stamprally/card" state={{ justSpot: id }} className="btn btn--primary" replace>
            スタンプカードを見る
          </Link>
        )}
      </div>

      {sea && <Burst kind="sea" />}
    </main>
  )
}
