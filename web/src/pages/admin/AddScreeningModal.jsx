import { useEffect, useState } from 'react'
import { api } from '../../api.js'
import ErrorMessage from '../../components/ErrorMessage.jsx'
import Modal from '../../components/Modal.jsx'
import { formatDateTime } from '../../format.js'

const emptyForm = { movie_id: '', theater_id: '', language: '', starts_at: '' }

function theaterLabel(theater) {
  const features = [
    `${theater.max_occupancy} seats`,
    theater.supports_3d ? '3D' : null,
    theater.has_enhanced_sound ? 'enhanced sound' : null,
  ]
  return `Theater ${theater.id} · ${features.filter(Boolean).join(' · ')}`
}

function endTime(startsAt, minutes) {
  const end = new Date(new Date(startsAt).getTime() + minutes * 60000)
  return end.toTimeString().slice(0, 5)
}

export default function AddScreeningModal({ onClose, onAdded }) {
  const [movies, setMovies] = useState([])
  const [theaters, setTheaters] = useState([])
  const [languages, setLanguages] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState(null)

  useEffect(() => {
    api('/admin/movies').then(setMovies).catch((err) => setError(err.message))
    api('/admin/theaters').then(setTheaters).catch((err) => setError(err.message))
  }, [])

  useEffect(() => {
    setLanguages([])
    if (!form.movie_id) return
    api(`/admin/movies/${form.movie_id}/languages`)
      .then(setLanguages)
      .catch((err) => setError(err.message))
  }, [form.movie_id])

  const movie = movies.find((item) => String(item.id) === form.movie_id)

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setAdded(null)
    try {
      const result = await api('/admin/screenings', {
        method: 'POST',
        body: {
          movie_id: Number(form.movie_id),
          theater_id: Number(form.theater_id),
          language: form.language,
          starts_at: form.starts_at,
        },
      })
      setAdded({ id: result.id, title: movie.title, starts_at: form.starts_at })
      onAdded()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Add screening" onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Movie
          <select value={form.movie_id} onChange={update('movie_id')} required>
            <option value="">Choose a movie</option>
            {movies.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} ({item.running_time_minutes} min)
              </option>
            ))}
          </select>
        </label>
        <label>
          Theater
          <select value={form.theater_id} onChange={update('theater_id')} required>
            <option value="">Choose a theater</option>
            {theaters.map((theater) => (
              <option key={theater.id} value={theater.id}>
                {theaterLabel(theater)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Language
          <input
            list="movie-languages"
            value={form.language}
            onChange={update('language')}
            placeholder={languages.length ? `Available: ${languages.join(', ')}` : 'Language'}
            required
          />
          <datalist id="movie-languages">
            {languages.map((language) => (
              <option key={language} value={language} />
            ))}
          </datalist>
        </label>
        <label>
          Starts at
          <input
            type="datetime-local"
            value={form.starts_at}
            onChange={update('starts_at')}
            required
          />
        </label>
        {movie && form.starts_at && (
          <p className="muted form-hint">
            Runs {formatDateTime(form.starts_at)} to {endTime(form.starts_at, movie.running_time_minutes)}
          </p>
        )}
        <ErrorMessage error={error} />
        {added && (
          <p className="success">
            Screening #{added.id} added: {added.title}, {formatDateTime(added.starts_at)}.
          </p>
        )}
        <button type="submit" disabled={busy}>
          {busy ? 'Adding…' : 'Add screening'}
        </button>
      </form>
    </Modal>
  )
}
