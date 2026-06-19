import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { DEMO_MODE, PRIZE_LOCATION } from '../config/event'
import { markRedeemed, useStampRally } from '../lib/useStampRally'
import { track } from '../lib/track'
import Dandelion from '../components/Dandelion'

export default function CompletePage() {
  const rally = useStampRally()
  const { achieved, acquiredCount, requiredCount, remainingToClear, redeemed } = rally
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
      <div className="page page--complete">
        <div className="complete complete--locked">
          <div className="complete__seal complete__seal--locked">
            <Dandelion bloomed={false} className="complete__dl" />
          </div>
          <p className="complete__kicker">Almost there</p>
          <h1 className="complete__h">あともう少し</h1>
          <p className="complete__sub">
            達成まであと <strong>{remainingToClear}</strong> つ。
            スポットをめぐって綿毛を集めましょう。
          </p>
          <Link to="/stamprally/card" className="btn btn--primary">
            スタンプカードへ
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page page--complete">
      <div className="complete">
        <div className="complete__seal">
          <Dandelion bloomed className="complete__dl" />
          {redeemed && <span className="complete__redeemed">交換済</span>}
        </div>

        <p className="complete__kicker">Achieved</p>
        <h1 className="complete__h">達成しました</h1>

        <div className="complete__panel">
          <p className="complete__lead">この画面を景品交換所でスタッフに見せてください。</p>
          <p className="complete__count">
            取得スタンプ <strong>{acquiredCount}</strong> / {requiredCount}（達成）
          </p>
          <p className="complete__place">交換場所：{PRIZE_LOCATION}</p>
        </div>

        <ul className="complete__notes">
          <li>景品交換は1回限りです。交換時にスタッフが確認します。</li>
          <li>この画面は記念にスクリーンショットでも残せます。</li>
        </ul>

        {/* 仕様 9-2: 任意。スタッフが交換後に押す「交換済み表示」（ローカル保存のみ） */}
        <div className="staffbar">
          <span className="staffbar__tag">Staff</span>
          {redeemed ? (
            <button className="staffbar__btn" onClick={() => markRedeemed(false)}>
              交換済みを取り消す
            </button>
          ) : (
            <button className="staffbar__btn" onClick={() => markRedeemed(true)}>
              交換済みにする
            </button>
          )}
        </div>

        <Link to="/stamprally/card" className="backlink backlink--center">
          ← スタンプカードへ戻る
        </Link>

        {DEMO_MODE && (
          <p className="complete__demo">
            ※ システムでは景品交換済みを管理しません（二重交換はスタッフ運用で確認）。
          </p>
        )}
      </div>
    </div>
  )
}
