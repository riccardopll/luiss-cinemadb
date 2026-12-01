import { RadioGroup } from 'radix-ui'

type SegmentedControlProps<Value extends string> = {
  id: string
  labelledBy: string
  value: Value
  options: { value: Value; label: string }[]
  onChange: (value: Value) => void
}

export function SegmentedControl<Value extends string>({
  id,
  labelledBy,
  value,
  options,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <RadioGroup.Root
      id={id}
      aria-labelledby={labelledBy}
      orientation="horizontal"
      value={value}
      onValueChange={(chosen) => onChange(chosen as Value)}
      className="grid h-10 auto-cols-fr grid-flow-col gap-1 rounded-md border border-input bg-input/20 p-1"
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="rounded-sm text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:bg-input data-[state=checked]:text-foreground"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  )
}
