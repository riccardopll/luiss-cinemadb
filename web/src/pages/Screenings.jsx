import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../api.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Poster from '../components/Poster.jsx'
import BuyTicketsModal from './BuyTicketsModal.jsx'
import { formatDate, formatMoney, formatTime } from '../format.js'

const emptyFilters = { title: '', genre: '', language: '', day: '', start_time: '' }

function groupByMovie(screenings) {
  const groups = new Map()
  for (const screening of screenings) {
    if (!groups.has(screening.title)) groups.set(screening.title, [])
    groups.get(screening.title).push(screening)
  }
  return [...groups]
}

export default function Screenings() {
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState({ ...emptyFilters, title: searchParams.get('title') ?? '' })
  const [genres, setGenres] = useState([])
  const [languages, setLanguages] = useState([])
  const [screenings, setScreenings] = useState(null)
  const [error, setError] = useState(null)
  const [selected, setSelected] = useState(null)

  async function search(criteria) {
    setError(null)
    const query = new URLSearchParams(Object.entries(criteria).filter(([, value]) => value))
    try {
      setScreenings(await api(`/screenings?${query}`))
    } catch (err) {
      setError(err.message)
      setScreenings([])
    }
  }

  useEffect(() => {
    api('/genres').then(setGenres).catch((err) => setError(err.message))
    api('/languages').then(setLanguages).catch((err) => setError(err.message))
    search(filters)
  }, [])

  function update(field) {
    return (event) => setFilters({ ...filters, [field]: event.target.value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    search(filters)
  }

  function handleReset() {
    setFilters(emptyFilters)
    search(emptyFilters)
  }

  return (
    <>
      <h1 className="page-title">Screenings</h1>

      <form className="card filters" onSubmit={handleSubmit}>
        <label>
          Title
          <input value={filters.title} onChange={update('title')} placeholder="Any title" />
        </label>
        <label>
          Genre
          <select value={filters.genre} onChange={update('genre')}>
            <option value="">Any genre</option>
            {genres.map((genre) => (
              <option key={genre}>{genre}</option>
            ))}
          </select>
        </label>
        <label>
          Language
          <select value={filters.language} onChange={update('language')}>
            <option value="">Any language</option>
            {languages.map((language) => (
              <option key={language}>{language}</option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" value={filters.day} onChange={update('day')} />
        </label>
        <label>
          From time
          <input type="time" value={filters.start_time} onChange={update('start_time')} />
        </label>
        <div className="filter-actions">
          <button type="submit">Search</button>
          <button type="button" className="ghost" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      <ErrorMessage error={error} />

      {screenings === null ? (
        <p className="muted">Loading screenings…</p>
      ) : screenings.length === 0 ? (
        <p className="muted">No upcoming screenings match these filters.</p>
      ) : (
        <>
          <p className="muted results-count">
            {screenings.length} upcoming screening{screenings.length === 1 ? '' : 's'}
          </p>
          <div className="movie-grid">
            {groupByMovie(screenings).map(([title, showtimes]) => (
              <article key={title} className="movie-card">
                <Poster title={title} />
                <h2 className="movie-title">{title}</h2>
                {showtimes.map((screening) => (
                  <Showtime
                    key={screening.id}
                    screening={screening}
                    onSelect={() => setSelected(screening)}
                  />
                ))}
              </article>
            ))}
          </div>
        </>
      )}

      {selected && (
        <BuyTicketsModal
          screening={selected}
          onClose={() => setSelected(null)}
          onPurchased={() => search(filters)}
        />
      )}
    </>
  )
}

function Showtime({ screening, onSelect }) {
  const soldOut = screening.available_seats === 0
  return (
    <button
      type="button"
      className={soldOut ? 'stub sold-out' : 'stub'}
      onClick={onSelect}
      disabled={soldOut}
    >
      <div className="stub-when">
        <span className="stub-time">{formatTime(screening.starts_at)}</span>
        <span className="stub-date">{formatDate(screening.starts_at)}</span>
      </div>
      <div className="stub-info">
        <span>
          {screening.language} · Theater {screening.theater_id}
        </span>
        <span className="stub-tags">
          {screening.supports_3d ? <span className="tag">3D</span> : null}
          {screening.has_enhanced_sound ? <span className="tag">Enhanced sound</span> : null}
        </span>
        <span className="stub-bottom">
          <strong>{formatMoney(screening.ticket_price)}</strong>
          <span className={soldOut ? 'seats seats-none' : 'seats'}>
            {soldOut ? 'Sold out' : `${screening.available_seats} seats left`}
          </span>
        </span>
      </div>
    </button>
  )
}
