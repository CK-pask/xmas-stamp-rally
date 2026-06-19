import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getSpot, REQUIRED_STAMP_COUNT } from '../config/event'
import { addStamp, useStampRally } from '../lib/useStampRally'
import { track } from '../lib/track'
import Dandelion from '../components/Dandelion'

type Status = 'acquired' | 'duplicate' | 'invalid' | 'disabled'

const REDIRECT_SECONDS = 5

export default function SpotPage() {
  const { id } = useParams<{ id: string }>()
  const nav = useNavigate()
  const rally = useStampRally()

  const [status, setStatus] = useState<Status | null>(null)
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS)
  const processed = useRef<string | null>(null)

  // --- スタンプ取得処理（スポットIDごとに1回だけ） ---
  useEffect(() => {
    if (!id || processed.current === id) return
    processed.current = id

    const spot = getSpot(id)
    if (!spot) {
      setStatus('invalid')
      return
    }
    if (!spot.enabled) {
      setStatus('disabled')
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
      setStatus('acquired')
    } else {
      track('stamp_duplicate', { spot_id: spot.id, spot_name: spot.name })
      setStatus('duplicate')
    }
  }, [id])

  // --- カードへ自動遷移（取得・重複時のみ） ---
  // 表示用カウントダウン(interval)と実際の遷移(timeout)を分離する。
  // nav() を setState 更新関数の中で呼ぶと「描画中に別コンポーネントを更新」エラーになるため。
  useEffect(() => {
    if (status !== 'acquired' && status !== 'duplicate') return
    setCountdown(REDIRECT_SECONDS) // スポットを移るたびカウントを戻す
    const tick = window.setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 0))
    }, 1000)
    const to = window.setTimeout(() => {
      nav('/stamprally/card', { replace: true, state: { justSpot: id } })
    }, REDIRECT_SECONDS * 1000)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(to)
    }
  }, [status, id, nav])

  const spot = getSpot(id)

  if (status === 'invalid') {
    return (
      <div className="page page--spot">
        <div className="spot spot--error">
          <p className="spot__kicker">Spot not found</p>
          <h1 className="spot__title">このQRは読み取れませんでした</h1>
          <p className="spot__sub">
            QRがこのスタンプラリーのものか、もう一度ご確認ください。
          </p>
          <Link to="/stamprally/card" className="btn btn--primary">
            スタンプカードへ戻る
          </Link>
        </div>
      </div>
    )
  }

  if (status === 'disabled') {
    return (
      <div className="page page--spot">
        <div className="spot spot--error">
          <p className="spot__kicker">{spot?.name}</p>
          <h1 className="spot__title">このスポットは今お休み中です</h1>
          <p className="spot__sub">他のスポットをめぐってみてください。</p>
          <Link to="/stamprally/card" className="btn btn--primary">
            スタンプカードへ戻る
          </Link>
        </div>
      </div>
    )
  }

  const acquired = status === 'acquired'

  return (
    <div className="page page--spot">
      <div className={`spot ${acquired ? 'spot--got' : 'spot--dup'}`}>
        <div className={`spot__stage ${acquired ? 'is-bloom' : ''}`}>
          <Dandelion bloomed className="spot__dl" />
        </div>

        {acquired ? (
          <>
            <p className="spot__kicker">Spot · {spot?.id}</p>
            <p className="spot__name">{spot?.name}</p>
            <h1 className="spot__title">
              スタンプを<em>取得しました</em>
            </h1>
            <p className="spot__count">
              現在の取得数 <strong>{rally.acquiredCount}</strong> / {rally.totalCount}
            </p>
            <p className="spot__sub">
              {rally.achieved
                ? 'おめでとうございます。達成条件をクリアしました。'
                : `あと ${rally.remainingToClear} 個で景品交換できます。`}
            </p>
          </>
        ) : (
          <>
            <p className="spot__kicker">Already lit</p>
            <p className="spot__name">{spot?.name}</p>
            <h1 className="spot__title">このスポットは取得済みです</h1>
            <p className="spot__sub">スタンプカードを確認してください。</p>
          </>
        )}

        <Link
          to="/stamprally/card"
          state={{ justSpot: id }}
          className="btn btn--primary"
          replace
        >
          スタンプカードを見る
        </Link>
        <p className="spot__redirect">{countdown}秒後に自動で移動します</p>
      </div>
    </div>
  )
}
