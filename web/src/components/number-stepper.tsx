import { MinusIcon, PlusIcon } from 'lucide-react'

const STEP_BUTTON =
  'flex size-8 items-center justify-center rounded-sm text-muted-foreground outline-none transition-colors hover:bg-input hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40'

type NumberStepperProps = {
  id: string
  value: string
  lowest: number
  unit: string
  onChange: (value: string) => void
}

export function NumberStepper({ id, value, lowest, unit, onChange }: NumberStepperProps) {
  const amount = Number(value) || 0

  return (
    <div className="flex h-10 w-fit items-center gap-1 rounded-md border border-input bg-input/20 p-1 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
      <button
        type="button"
        aria-label={`One ${unit} fewer`}
        className={STEP_BUTTON}
        disabled={amount <= lowest}
        onClick={() => onChange(String(Math.max(lowest, amount - 1)))}
      >
        <MinusIcon className="size-4" />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={lowest}
        step="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        className="w-10 [appearance:textfield] bg-transparent text-center text-base font-semibold outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label={`One ${unit} more`}
        className={STEP_BUTTON}
        onClick={() => onChange(String(Math.max(lowest, amount + 1)))}
      >
        <PlusIcon className="size-4" />
      </button>
    </div>
  )
}
