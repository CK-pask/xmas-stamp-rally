import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { COPY } from '../config/copy'
import { DEMO_MODE, ENABLED_SPOTS, EVENT_NAME, PRIZE_LOCATION } from '../config/event'
import { tick } from '../lib/env'
import { markRedeemed, useStampRally } from '../lib/useStampRally'
import { track } from '../lib/track'
import BloomFlower from '../components/BloomFlower'
import Fluff from '../components/Fluff'
import LiveClock, { formatStamp } from '../components/LiveClock'
import SlideConfirm from '../components/SlideConfirm'

export default function CompletePage() {
  const rally = useStampRally()
  const { achieved, acquiredCount, requiredCount, remainingToClear, redeemed, redeemedAt } = rally
  const [undo, setUndo] = useState(false)
  const fired = useRef(false)

  // 達成画面（景品交換案内）を実際に表示したときだけ1回送る。
  // 未達成の「あともう少し」画面では送らない。
  useEffect(() => {
    if (fired.current || !achieved) return
    fired.current = true
    track('prize_screen_view', { stamp_count: acquiredCount })
  }, [achieved, acquiredCount])

  // 未達成のときは達成を偽装しない（仕様に忠実）
  if (!achieved) {
    return (
      <main className="page page--prize">
        <section className="stage stage--spot stage--dim">
          <BloomFlower mode="seed" className="spot__flower" />
        </section>
        <section className="sheet sheet--action">
          <div className="panel panel--result">
            <h1 className="display h1">{COPY.almost}</h1>
            <p className="remain">
              <span>{COPY.remain[0]}</span>
              <strong className="num">{remainingToClear}</strong>
              <span>{COPY.remain[1]}で景品</span>
            </p>
            <p className="lede">会場のQRを読み取って、あかりを集めましょう。</p>
          </div>
        </section>
        <div className="actionbar">
          <Link to="/stamprally/card" className="btn btn--primary">
            スタンプカードを見る
          </Link>
        </div>
      </main>
    )
  }

  const stamp = formatStamp(redeemedAt)

  return (
    <main className={`page page--prize ${redeemed ? 'is-redeemed' : 'is-open'}`}>
      <section className="stage stage--prize">
        <header className="bar">
          <Link to="/stamprally/card" className="bar__link bar__link--back">
            ← スタンプカード
          </Link>
        </header>
        <div className="bouquet" aria-hidden="true">
          {Array.from({ length: requiredCount }).map((_, i) => (
            <Fluff key={i} on className="bouquet__f" />
          ))}
        </div>
        <h1 className="display prize__h">{redeemed ? COPY.thanks : COPY.prize}</h1>
      </section>

      <section className="sheet">
        <div className="ticket">
          <div className="ticket__main">
            <p className="kicker kicker--ink" aria-hidden="true">
              prize ticket
            </p>
            <p className="display ticket__name">{COPY.ticket}</p>
            <p className="ticket__event">{EVENT_NAME}</p>

            {redeemed ? (
              <p className="seal">
                <span className="display seal__w">{COPY.redeemed}</span>
                {stamp && <span className="seal__t">{stamp}</span>}
              </p>
            ) : (
              <LiveClock />
            )}

            <p className="ticket__lead">
              {redeemed
                ? 'この券は、使いおわりました。'
                : 'この画面を、スタッフに見せてください。'}
            </p>

            <dl className="ticket__facts">
              <div>
                <dt>交換場所</dt>
                <dd>{PRIZE_LOCATION}</dd>
              </div>
              <div>
                <dt>あつめた数</dt>
                <dd>
                  {acquiredCount}つ（{requiredCount}つで達成）
                </dd>
              </div>
            </dl>
          </div>

          <div className="ticket__perf" aria-hidden="true" />

          {/* 仕様 9-2: スタッフが渡したあとに行う「交換済み表示」（この端末の中だけに保存） */}
          <div className="ticket__staff">
            <p className="ticket__staff-h">スタッフ用</p>
            {!redeemed && (
              <SlideConfirm
                label="右へすべらせて交換ずみに"
                onConfirm={() => {
                  markRedeemed(true)
                  tick(40)
                }}
              />
            )}
            {redeemed && !undo && (
              <button className="textbtn" onClick={() => setUndo(true)}>
                まちがえたときは取り消す
              </button>
            )}
            {redeemed && undo && (
              <div className="undo">
                <p className="undo__q">交換ずみを取り消しますか？</p>
                <button
                  className="btn btn--line"
                  onClick={() => {
                    markRedeemed(false)
                    setUndo(false)
                  }}
                >
                  取り消す
                </button>
                <button className="btn btn--quiet" onClick={() => setUndo(false)}>
                  このままにする
                </button>
              </div>
            )}
          </div>
        </div>

        {redeemed ? (
          <>
            <p className="lede lede--center">
              {acquiredCount < ENABLED_SPOTS.length
                ? 'のこりのあかりも、さがしてみてください。'
                : '冬の村を、ゆっくりたのしんでください。'}
            </p>
            <Link to="/stamprally/card" className="btn btn--primary">
              スタンプカードを見る
            </Link>
          </>
        ) : (
          <p className="fine fine--center">景品の交換は、おひとり1回です。</p>
        )}

        {DEMO_MODE && (
          <p className="fine fine--demo">
            ※ 交換ずみの記録は、このスマホの中だけに残ります（二重の交換はスタッフの運用で確認します）。
          </p>
        )}
      </section>
    </main>
  )
}
