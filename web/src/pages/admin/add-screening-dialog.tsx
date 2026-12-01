import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { ErrorAlert } from '@/components/error-alert'
import { Field } from '@/components/field'
import { InfoTooltip } from '@/components/info-tooltip'
import { SuccessAlert } from '@/components/success-alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { api, type Theater } from '@/lib/api'
import { formatDateTime, plural, theaterFeatures } from '@/lib/format'
import { queries } from '@/lib/queries'

const MILLISECONDS_PER_MINUTE = 60_000
const MOVIE_FIELD = 'movie'
const SCHEDULING_RULES =
  'The cinema is open from 10:00 to 23:59 and a theater shows one movie at a time.'

function theaterLabel(theater: Theater) {
  const details = [plural(theater.max_occupancy, 'seat'), ...theaterFeatures(theater)]
  return `Theater ${theater.id}: ${details.join(', ')}`
}

function endTime(startsAt: string, runningTimeMinutes: number) {
  const end = new Date(new Date(startsAt).getTime() + runningTimeMinutes * MILLISECONDS_PER_MINUTE)
  return end.toTimeString().slice(0, 5)
}

export function AddScreeningDialog({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const [movieId, setMovieId] = useState('')
  const [theaterId, setTheaterId] = useState('')
  const [language, setLanguage] = useState('')
  const [startsAt, setStartsAt] = useState('')

  const movies = useQuery(queries.movies)
  const theaters = useQuery(queries.theaters)
  const languages = useQuery({ ...queries.movieLanguages(Number(movieId)), enabled: movieId !== '' })
  const movie = movies.data?.find((candidate) => String(candidate.id) === movieId)

  const addScreening = useMutation({
    mutationFn: api.addScreening,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })
  const addedMovie = movies.data?.find(
    (candidate) => candidate.id === addScreening.variables?.movie_id,
  )
  const loadError = movies.error ?? theaters.error ?? languages.error
  const [incomplete, setIncomplete] = useState(false)

  function chooseMovie(chosenMovieId: string) {
    setMovieId(chosenMovieId)
    setLanguage('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setIncomplete(!movieId || !theaterId)
    if (!movieId || !theaterId) return
    addScreening.mutate({
      movie_id: Number(movieId),
      theater_id: Number(theaterId),
      language,
      starts_at: startsAt,
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          document.getElementById(MOVIE_FIELD)?.focus()
        }}
      >
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>Add screening</DialogTitle>
            <InfoTooltip label="Scheduling rules">{SCHEDULING_RULES}</InfoTooltip>
          </div>
          <DialogDescription className="sr-only">{SCHEDULING_RULES}</DialogDescription>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <Field label="Movie" htmlFor={MOVIE_FIELD}>
            <Select value={movieId} onValueChange={chooseMovie}>
              <SelectTrigger id={MOVIE_FIELD} className="w-full">
                <SelectValue placeholder="Choose a movie" />
              </SelectTrigger>
              <SelectContent>
                {movies.data?.map((candidate) => (
                  <SelectItem key={candidate.id} value={String(candidate.id)}>
                    {candidate.title} ({candidate.running_time_minutes} min)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Theater" htmlFor="theater">
            <Select value={theaterId} onValueChange={setTheaterId}>
              <SelectTrigger id="theater" className="w-full">
                <SelectValue placeholder="Choose a theater" />
              </SelectTrigger>
              <SelectContent>
                {theaters.data?.map((theater) => (
                  <SelectItem key={theater.id} value={String(theater.id)}>
                    {theaterLabel(theater)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field
            label="Language"
            htmlFor="language"
            hint={
              languages.data && (
                <span className="flex flex-wrap gap-1.5">
                  {languages.data.map((available) => (
                    <button
                      key={available}
                      type="button"
                      aria-pressed={available === language}
                      className="rounded-sm border border-input px-2.5 py-1 font-medium outline-none transition-colors hover:bg-input/50 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-gold/50 aria-pressed:bg-gold/10 aria-pressed:text-gold"
                      onClick={() => setLanguage(available)}
                    >
                      {available}
                    </button>
                  ))}
                </span>
              )
            }
          >
            <Input
              id="language"
              autoComplete="off"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              required
            />
          </Field>
          <Field
            label="Starts at"
            htmlFor="starts-at"
            hint={
              movie &&
              startsAt &&
              `Runs ${formatDateTime(startsAt)}–${endTime(startsAt, movie.running_time_minutes)}`
            }
          >
            <Input
              id="starts-at"
              type="datetime-local"
              value={startsAt}
              onChange={(event) => setStartsAt(event.target.value)}
              required
            />
          </Field>
          <ErrorAlert
            message={
              incomplete
                ? 'Choose a movie and a theater.'
                : (addScreening.error ?? loadError)?.message
            }
          />
          {addScreening.isSuccess && (
            <SuccessAlert>
              Screening #{addScreening.data.id} added: {addedMovie?.title},{' '}
              {formatDateTime(addScreening.variables.starts_at)}.
            </SuccessAlert>
          )}
          <Button type="submit" size="lg" className="mt-1" disabled={addScreening.isPending}>
            {addScreening.isPending ? 'Adding…' : 'Add screening'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
