import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { SPOTS } from '../config/event'

// アプリのベースURL（ハッシュより前）。QRは base + '#/stamp/<id>' を指す。
function baseUrl(): string {
  if (typeof window === 'undefined') return ''
  return window.location.origin + window.location.pathname
}

function spotUrl(id: string): string {
  return `${baseUrl()}#/stamp/${id}`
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
    <div className="page page--qr">
      <header className="cardhead">
        <Link to="/stamprally" className="backlink">
          ← トップへ
        </Link>
        <p className="cardhead__kicker">For staff · QR Sheet</p>
        <h1 className="cardhead__h">QRコード用URL一覧</h1>
        <p className="cardhead__sub">各スポットに掲示する{SPOTS.length}本のQR。</p>
      </header>

      <p className="qr__note">
        印刷前に、iPhone / Android の標準カメラで読み取れるか実機確認してください。
        暗所・反射のあるラミネートでも読み取れるかチェックを。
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
                  {s.sponsorName ? `　·　${s.sponsorName}` : ''}
                </p>
                <code className="qr__url">{url}</code>
                <button className="qr__copy" onClick={() => copy(url, s.id)}>
                  {copied === s.id ? 'コピーしました' : 'URLをコピー'}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      <p className="qr__foot">
        掲示物には「QRを読み取ってスタンプをゲット」「最初に使ったブラウザで続けてください」も添えてください。
      </p>
    </div>
  )
}
