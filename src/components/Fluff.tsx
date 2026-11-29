interface Props {
  /** ともっているか */
  on: boolean
  className?: string
}

/** 小さな綿毛（一覧・券などで使う）。飾りなので読み上げない。 */
export default function Fluff({ on, className }: Props) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={['fluff', on ? 'is-on' : 'is-off', className ?? ''].join(' ').trim()}
      aria-hidden="true"
      focusable="false"
    >
      <use href={on ? '#fluff' : '#seed'} />
    </svg>
  )
}
