import { Link } from 'react-router-dom'
import {
  ENABLED_SPOTS,
  EVENT_NAME,
  PRIZE_LOCATION,
  REQUIRED_STAMP_COUNT,
} from '../config/event'
import Dandelion from '../components/Dandelion'

const STEPS = [
  { t: 'QRを読み取る', d: '会場の各スポットにあるQRを、スマホのカメラで読み取ります。' },
  { t: '綿毛がともる', d: 'スポットを訪れるたび、スタンプカードの綿毛がひとつ点灯します。' },
  { t: '景品と交換', d: `${REQUIRED_STAMP_COUNT}つ集めたら達成。達成画面を交換所で見せてください。` },
]

export default function TopPage() {
  return (
    <div className="page page--top">
      <header className="hero">
        <p className="hero__eyebrow">WINTER STAMP RALLY</p>
        <div className="hero__lantern">
          <Dandelion bloomed className="hero__dl" />
        </div>
        <h1 className="hero__title">
          ひかりの綿毛を
          <br />
          あつめよう
        </h1>
        <p className="hero__event">{EVENT_NAME}</p>
        <p className="hero__lead">
          会場をめぐってQRを読み取るたび、夜のテラスに綿毛の灯りがひとつずつ増えていきます。
        </p>
        <Link to="/stamprally/card" className="btn btn--primary">
          スタンプカードを見る
        </Link>
      </header>

      <section className="panel">
        <h2 className="panel__h">あそびかた</h2>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li className="step" key={s.t}>
              <span className="step__num">{i + 1}</span>
              <div className="step__body">
                <p className="step__t">{s.t}</p>
                <p className="step__d">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <h2 className="panel__h">スタンプと達成条件</h2>
        <dl className="facts">
          <div className="fact">
            <dt className="fact__k">スポット数</dt>
            <dd className="fact__v">
              <span className="fact__num">{ENABLED_SPOTS.length}</span> ヶ所
            </dd>
          </div>
          <div className="fact">
            <dt className="fact__k">達成条件</dt>
            <dd className="fact__v">
              <span className="fact__num">{REQUIRED_STAMP_COUNT}</span> つ集める
            </dd>
          </div>
          <div className="fact fact--wide">
            <dt className="fact__k">景品交換場所</dt>
            <dd className="fact__v fact__v--text">{PRIZE_LOCATION}</dd>
          </div>
        </dl>
      </section>

      <section className="panel panel--quiet">
        <h2 className="panel__h">注意事項</h2>
        <ul className="notes">
          <li>スタンプはこのスマホ・このブラウザの中に保存されます。最初に使ったブラウザで続けてください。</li>
          <li>端末やブラウザを変えると、別の参加としてはじめからになります。</li>
          <li>通信環境により、ページの読み込みに時間がかかる場合があります。</li>
          <li>景品の交換は、達成画面を景品交換所のスタッフにお見せください。</li>
        </ul>
      </section>
    </div>
  )
}
