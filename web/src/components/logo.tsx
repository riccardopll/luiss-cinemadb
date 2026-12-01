import { cn } from '@/lib/utils'

export function Logo({ large = false }: { large?: boolean }) {
  return (
    <span className="inline-flex flex-col items-center font-display leading-none text-foreground">
      <span
        className={cn(
          'font-bold tracking-[0.14em] uppercase first-letter:text-primary',
          large ? 'text-4xl' : 'text-xl',
        )}
      >
        ASql Roma
      </span>
      <span
        className={cn(
          'mt-1.5 flex w-full items-center gap-2 text-gold uppercase before:h-px before:flex-1 before:bg-gold after:h-px after:flex-1 after:bg-gold',
          large ? 'text-sm' : 'text-[0.625rem]',
        )}
      >
        <span className="-mr-[0.5em] tracking-[0.5em]">Cinema</span>
      </span>
    </span>
  )
}
