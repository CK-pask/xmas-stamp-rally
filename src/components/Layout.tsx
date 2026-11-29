import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { DEMO_MODE } from '../config/event'
import { useStampRally } from '../lib/useStampRally'
import Sprite from './Sprite'
import FluffField from './FluffField'
import DandelionCanopy from './DandelionCanopy'
import DemoDock from './DemoDock'

/**
 * どの画面も「あかりテラスの夜」の中にある。
 *   夜空（にじむ灯り・紙のような粒子） → 漂う光の粒 → 上から吊るした綿毛の灯り → 中身
 */
export default function Layout({ children }: { children: ReactNode }) {
  const { storageOk } = useStampRally()
  const { pathname } = useLocation()

  // 画面を移ったら、いちばん上から見せる
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app">
      <Sprite />
      <div className="sky" aria-hidden="true">
        <div className="sky__glow" />
        <div className="sky__terrace" />
      </div>
      <FluffField />
      <DandelionCanopy />

      {!storageOk && (
        <p className="warnbar" role="status">
          このブラウザは記録を残せません（プライベートブラウズなど）。閉じるとスタンプが消えます。
        </p>
      )}

      {children}

      {DEMO_MODE && <DemoDock />}
    </div>
  )
}
