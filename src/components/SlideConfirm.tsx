import { useRef, useState, type CSSProperties } from 'react'

interface Props {
  label: string
  onConfirm: () => void
}

const THRESHOLD = 92

/**
 * 右へすべらせて確定する（スタッフ用）。
 * - タップ1回では確定しない（来場者の押しまちがいを防ぐ）
 * - 長押しのように秒数を説明しなくてよく、行列でも止まらない
 * - 中身は <input type="range"> なので、キーボードや読み上げでも操作できる
 * - つまみ以外（右のほう）を突いた場合は、確定させずに戻す
 */
export default function SlideConfirm({ label, onConfirm }: Props) {
  const [value, setValue] = useState(0)
  const badStart = useRef(false)
  const done = useRef(false)

  const release = () => {
    if (done.current) return
    if (value >= THRESHOLD && !badStart.current) {
      done.current = true
      onConfirm()
      return
    }
    badStart.current = false
    setValue(0)
  }

  return (
    <div
      className={`slide ${value > 4 ? 'is-moving' : ''}`}
      style={{ '--p': `${value}%` } as CSSProperties}
    >
      <span className="slide__fill" aria-hidden="true" />
      <span className="slide__label" aria-hidden="true">
        {label}
      </span>
      <input
        type="range"
        className="slide__input"
        min={0}
        max={100}
        step={1}
        value={value}
        aria-label={label}
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          badStart.current = (e.clientX - r.left) / r.width > 0.3
        }}
        onChange={(e) => setValue(Number(e.target.value))}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyUp={release}
        onBlur={release}
      />
    </div>
  )
}
