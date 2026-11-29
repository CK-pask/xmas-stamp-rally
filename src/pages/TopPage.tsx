import { Link } from 'react-router-dom'
import { COPY } from '../config/copy'
import {
  ENABLED_SPOTS,
  EVENT_NAME,
  PRIZE_LOCATION,
  REQUIRED_STAMP_COUNT,
} from '../config/event'
import { useStampRally } from '../lib/useStampRally'
import BloomFlower from '../components/BloomFlower'
import Pips from '../components/Pips'

const STEPS = [
  {
    t: 'QRを読み取る',
    d: `会場の${ENABLED_SPOTS.length}ヶ所にあるQRを、スマホのカメラで読み取ります。`,
  },
  { t: '綿毛がともる', d: '読み取るたび、スタンプカードのあかりがひとつ増えます。' },
  {
    t: '景品と交換',
    d: `${REQUIRED_STAMP_COUNT}つ集めたら、ひきかえ券の画面を交換所のスタッフに見せてください。`,
  },
]

export default function TopPage() {
  const { acquiredCount, requiredCount, remainingToClear, achieved } = useStampRally()

  return (
    <main className="page page--top">
      <section className="stage stage--top">
        <p className="eyebrow" aria-hidden="true">
          Christmas Lantern Garden
        </p>
        <BloomFlower mode="still" className="top__flower" />
        <h1 className="display top__title">
          <span>
            {COPY.topTitle.before}
            <em className="gold">{COPY.topTitle.glow}</em>
            {COPY.topTitle.after}
          </span>
          <span>{COPY.topTitle.second}</span>
        </h1>
        <p className="top__event">{EVENT_NAME}</p>
        <p className="lede lede--center">
          <span className="nw">会場のQRを読むたび、</span>
          <span className="nw">綿毛のあかりがひとつ、ともります。</span>
          <span className="nw">{ENABLED_SPOTS.length}ヶ所のうち、</span>
          <span className="nw">どこでも{REQUIRED_STAMP_COUNT}つで</span>
          <span className="nw">景品と交換できます。</span>
        </p>

        {acquiredCount > 0 && (
          <div className="now">
            <Pips count={acquiredCount} goal={requiredCount} />
            <p className="now__t">
              {achieved
                ? '景品と交換できます。'
                : `いま${acquiredCount}つ。あと${remainingToClear}つで景品です。`}
            </p>
          </div>
        )}

        <Link to="/stamprally/card" className="btn btn--primary">
          スタンプカードを見る
        </Link>
      </section>

      <section className="sheet">
        <section className="panel">
          <p className="kicker" aria-hidden="true">
            how to play
          </p>
          <h2 className="display h2">{COPY.howto}</h2>
          <ol className="steps">
            {STEPS.map((s) => (
              <li className="step" key={s.t}>
                <p className="step__t">{s.t}</p>
                <p className="step__d">{s.d}</p>
              </li>
            ))}
          </ol>

          <dl className="facts">
            <div className="fact">
              <dt>景品の交換場所</dt>
              <dd>{PRIZE_LOCATION}</dd>
            </div>
          </dl>
        </section>

        <section className="panel panel--quiet">
          <p className="kicker" aria-hidden="true">
            please note
          </p>
          <h2 className="display h2">{COPY.notes}</h2>
          <ul className="notes">
            <li>記録は、このスマホのこのブラウザに残ります。毎回、同じスマホのカメラで読み取ってください。</li>
            <li>スマホやブラウザを変えると、はじめからになります。</li>
            <li>会場が混み合うと、ページがひらくまで時間がかかることがあります。</li>
          </ul>
        </section>
      </section>
    </main>
  )
}
