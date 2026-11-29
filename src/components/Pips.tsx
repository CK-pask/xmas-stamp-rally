interface Props {
  /** ともった数 */
  count: number
  /** 目標の数（達成に必要な数） */
  goal: number
  /** いま増えたぶんを、少し遅れてともす */
  fresh?: boolean
}

/** 目標までの進み具合。8ではなく「5つ」で見せる。 */
export default function Pips({ count, goal, fresh }: Props) {
  const lit = Math.min(count, goal)
  return (
    <div className="pips" role="img" aria-label={`${goal}つのうち${lit}つ`}>
      {Array.from({ length: goal }).map((_, i) => (
        <span
          key={i}
          className={[
            'pip',
            i < lit ? 'is-on' : '',
            fresh && i === lit - 1 ? 'is-fresh' : '',
          ]
            .join(' ')
            .trim()}
        />
      ))}
    </div>
  )
}
