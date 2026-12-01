import { useQuery } from '@tanstack/react-query'
import { SearchIcon, SparklesIcon, XIcon } from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useEffectEvent, useState } from 'react'
import { ErrorAlert } from '@/components/error-alert'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { ScreeningFilters } from '@/lib/api'
import { queries } from '@/lib/queries'
import { cn } from '@/lib/utils'

const ANY = 'any'
const TITLE_DELAY_MS = 300
const FILTER =
  'flex h-10 items-center gap-2 rounded-md border border-input bg-input/20 px-3 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30 hover:bg-input/40'
const APPLIED = 'border-gold/50 bg-gold/10 hover:bg-gold/15'
const BARE_INPUT = 'min-w-0 bg-transparent outline-none placeholder:text-muted-foreground'

type MoodBarProps = {
  mood: string
  onRecommend: (description: string) => void
  onClear: () => void
  isPending: boolean
}

export function MoodBar({ mood, onRecommend, onClear, isPending }: MoodBarProps) {
  const [description, setDescription] = useState(mood)
  const [applied, setApplied] = useState(mood)

  if (applied !== mood) {
    setApplied(mood)
    setDescription(mood)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onRecommend(description.trim())
  }

  return (
    <form
      className="flex items-center gap-3 rounded-xl border border-input bg-card py-2 pr-2 pl-4 shadow-lg shadow-black/25 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30"
      onSubmit={handleSubmit}
    >
      <SparklesIcon className="size-5 shrink-0 text-gold" />
      <input
        aria-label="What are you in the mood for?"
        className={`${BARE_INPUT} h-10 flex-1 text-base`}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="What are you in the mood for? Describe it in English or Italian"
        required
      />
      {mood !== '' && (
        <Button type="button" variant="ghost" onClick={onClear}>
          <XIcon />
          Clear
        </Button>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending ? 'Finding movies…' : 'Recommend'}
      </Button>
    </form>
  )
}

type FilterBarProps = {
  filters: ScreeningFilters
  onChange: (filters: ScreeningFilters) => void
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const genres = useQuery(queries.genres)
  const languages = useQuery(queries.languages)
  const appliedTitle = filters.title ?? ''
  const [title, setTitle] = useState(appliedTitle)
  const [syncedTitle, setSyncedTitle] = useState(appliedTitle)

  if (syncedTitle !== appliedTitle) {
    setSyncedTitle(appliedTitle)
    setTitle(appliedTitle)
  }

  function change(name: keyof ScreeningFilters, value: string) {
    const next = { ...filters, [name]: value === ANY ? '' : value }
    onChange(Object.fromEntries(Object.entries(next).filter(([, kept]) => kept)))
  }

  const applyTitle = useEffectEvent(() => {
    if (title.trim() !== appliedTitle) change('title', title.trim())
  })

  useEffect(() => {
    const timer = setTimeout(applyTitle, TITLE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [title])

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className={cn(FILTER, 'w-full sm:w-64', appliedTitle && APPLIED)}>
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          <input
            aria-label="Title"
            className={`${BARE_INPUT} flex-1`}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Search by title"
          />
        </label>
        <FilterSelect
          label="Genre"
          anyLabel="All genres"
          value={filters.genre}
          options={genres.data}
          onChange={(genre) => change('genre', genre)}
        />
        <FilterSelect
          label="Language"
          anyLabel="All languages"
          value={filters.language}
          options={languages.data}
          onChange={(language) => change('language', language)}
        />
        <FilterPicker label="Date" applied={Boolean(filters.day)}>
          <input
            type="date"
            className={BARE_INPUT}
            value={filters.day ?? ''}
            onChange={(event) => change('day', event.target.value)}
          />
        </FilterPicker>
        <FilterPicker label="From" applied={Boolean(filters.start_time)}>
          <input
            type="time"
            className={BARE_INPUT}
            value={filters.start_time ?? ''}
            onChange={(event) => change('start_time', event.target.value)}
          />
        </FilterPicker>
        {Object.keys(filters).length > 0 && (
          <Button variant="ghost" onClick={() => onChange({})}>
            <XIcon />
            Clear filters
          </Button>
        )}
      </div>
      <ErrorAlert message={(genres.error ?? languages.error)?.message} />
    </div>
  )
}

type FilterSelectProps = {
  label: string
  anyLabel: string
  value: string | undefined
  options: string[] | undefined
  onChange: (value: string) => void
}

function FilterSelect({ label, anyLabel, value, options, onChange }: FilterSelectProps) {
  return (
    <Select value={value || ANY} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={cn(value && APPLIED)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ANY}>{anyLabel}</SelectItem>
        {options?.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

type FilterPickerProps = {
  label: string
  applied: boolean
  children: ReactNode
}

function FilterPicker({ label, applied, children }: FilterPickerProps) {
  return (
    <label className={cn(FILTER, applied && APPLIED)}>
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}
