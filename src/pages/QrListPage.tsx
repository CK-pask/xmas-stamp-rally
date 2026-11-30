import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { COPY } from '../config/copy'
import { SPOTS } from '../config/event'

// アプリのベースURL（ハッシュより前）。QRは base + '?openExternalBrowser=1#/stamp/<id>' を指す。
// openExternalBrowser=1 は LINE のQRリーダーで読んだ時に、LINEの中ではなく
// ふだんのブラウザ（Safari / Chrome）でひらかせる指定。記録が2か所に分かれるのを防ぐ。
function baseUrl(): string {
  if (typeof window === 'undefined') return ''
  return window.location.origin + window.location.pathname
}

function spotUrl(id: string): string {
  return `${baseUrl()}?openExternalBrowser=1#/stamp/${id}`
}

function QrImg({ text }: { text: string }) {
  const [src, setSrc] = useState<string>('')
  useEffect(() => {
    let alive = true
    QRCode.toDataURL(text, {
      margin: 1,
      width: 240,
      color: { dark: '#0a1023', light: '#fff5dc' },
    })
      .then((url) => {
        if (alive) setSrc(url)
      })
      .catch(() => {
        if (alive) setSrc('')
      })
    return () => {
      alive = false
    }
  }, [text])
  return src ? (
    <img className="qr__img" src={src} alt="" width={124} height={124} />
  ) : (
    <div className="qr__img qr__img--ph" aria-hidden="true" />
  )
}

export default function QrListPage() {
  const [copied, setCopied] = useState<string | null>(null)

  const copy = (url: string, id: string) => {
    navigator.clipboard?.writeText(url).then(
      () => {
        setCopied(id)
        window.setTimeout(() => setCopied((c) => (c === id ? null : c)), 1400)
      },
      () => {},
    )
  }

  return (
    <main className="page page--qr">
      <section className="stage stage--bar">
        <header className="bar">
          <Link to="/stamprally" className="bar__link bar__link--back">
            ← トップへ
          </Link>
        </header>
        <h1 className="display qr__h">{COPY.qrTitle}</h1>
        <p className="stage__sub">各スポットに掲示する{SPOTS.length}本のQR（運営用）</p>
      </section>

      <section className="sheet">
        <p className="fine">
          印刷の前に、iPhone / Android の標準カメラで読み取れるか実機でたしかめてください。
          暗い場所や、反射するラミネートでも読めるかも確認を。
        </p>

        <div className="qr__list">
          {SPOTS.map((s) => {
            const url = spotUrl(s.id)
            return (
              <article className="qr" key={s.id}>
                <QrImg text={url} />
                <div className="qr__meta">
                  <p className="qr__name">{s.name}</p>
                  <p className="qr__id">
                    /stamp/{s.id}
                    {s.sponsorName ? `（${s.sponsorName}）` : ''}
                  </p>
                  <code className="qr__url">{url}</code>
                  <button
                    className={`qr__copy ${copied === s.id ? 'is-copied' : ''}`}
                    onClick={() => copy(url, s.id)}
                  >
                    {copied === s.id ? 'コピーしました' : 'URLをコピー'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        <p className="fine">
          看板には「QRを読み取ってスタンプをゲット」「毎回、同じスマホのカメラで読み取ってください」も添えてください。
        </p>
      </section>
    </main>
  )
}
