import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Poster from '../components/Poster.jsx'

export default function Recommendations() {
  const [description, setDescription] = useState('')
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      setResults(await api('/recommendations', { method: 'POST', body: { description } }))
    } catch (err) {
      setError(err.message)
      setResults(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1 className="page-title">Recommendations</h1>
      <form className="card form recommend-form" onSubmit={handleSubmit}>
        <label>
          Describe what you would like to watch, in English or Italian
          <textarea
            rows="3"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                event.currentTarget.form.requestSubmit()
              }
            }}
            placeholder="I like science-fiction movies about space and technology."
          />
        </label>
        <ErrorMessage error={error} />
        <div className="recommend-actions">
          <button type="submit" disabled={busy}>
            {busy ? 'Finding movies…' : 'Recommend 3 movies'}
          </button>
          {busy && (
            <span className="muted">The first search can take a little while as the model loads.</span>
          )}
        </div>
      </form>

      {results && (
        <div className="recommend-grid">
          {results.map((movie, index) => (
            <article key={movie.id} className="recommend-card">
              <span className="recommend-rank">{index + 1}</span>
              <Poster id={movie.id} title={movie.title} />
              <h2 className="movie-title">{movie.title}</h2>
              <span className="muted">Similarity {movie.similarity.toFixed(2)}</span>
              <Link className="button" to={`/screenings?title=${encodeURIComponent(movie.title)}`}>
                See screenings
              </Link>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
