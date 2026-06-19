import type { Spot } from '../config/event'
import Dandelion from './Dandelion'

interface Props {
  spot: Spot
  acquired: boolean
  /** 直前に取得したスポット（演出を強める） */
  justBloomed?: boolean
}

export default function StampPod({ spot, acquired, justBloomed }: Props) {
  return (
    <div
      className={[
        'pod',
        acquired ? 'pod--on' : 'pod--off',
        justBloomed ? 'pod--pop' : '',
      ].join(' ')}
    >
      <div className="pod__art">
        <Dandelion bloomed={acquired} className="pod__svg" />
      </div>
      <span className="pod__label">{spot.name}</span>
      <span className="pod__state">{acquired ? '点灯' : 'これから'}</span>
    </div>
  )
}
