import { useState } from 'react'
import { posterFor } from '../posters.js'

export default function Poster({ id, title }) {
  const [failed, setFailed] = useState(false)
  const src = posterFor(id ?? title)

  if (!src || failed) {
    return (
      <div className="poster poster-fallback">
        <span>{title}</span>
      </div>
    )
  }
  return <img className="poster" src={src} alt={`${title} poster`} onError={() => setFailed(true)} />
}
