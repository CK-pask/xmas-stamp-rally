import type { ReactNode } from 'react'
import { DEMO_MODE } from '../config/event'
import { useStampRally } from '../lib/useStampRally'
import FluffField from './FluffField'
import DandelionCanopy from './DandelionCanopy'
import DemoDock from './DemoDock'

export default function Layout({ children }: { children: ReactNode }) {
  const { storageOk } = useStampRally()
  return (
    <div className="app">
      <div className="sky" aria-hidden="true">
        <div className="sky__glow" />
        <div className="sky__terrace" />
      </div>
      <FluffField />
      <DandelionCanopy />

      {!storageOk && (
        <div className="warnbar" role="status">
          このブラウザでは保存ができません。ページを閉じるとスタンプは消えます（プライベートモード等）。
        </div>
      )}

      <main className="shell">{children}</main>

      {DEMO_MODE && <DemoDock />}
    </div>
  )
}
