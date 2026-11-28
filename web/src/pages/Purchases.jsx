import { useEffect, useState } from 'react'
import { api } from '../api.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Poster from '../components/Poster.jsx'
import { capitalize, formatDateTime, formatMoney } from '../format.js'

export default function Purchases() {
  const [purchases, setPurchases] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('/purchases')
      .then(setPurchases)
      .catch((err) => {
        setError(err.message)
        setPurchases([])
      })
  }, [])

  return (
    <>
      <h1 className="page-title">My tickets</h1>
      <ErrorMessage error={error} />
      {purchases === null ? (
        <p className="muted">Loading…</p>
      ) : purchases.length === 0 ? (
        <p className="muted">You haven't bought any tickets yet.</p>
      ) : (
        <div className="purchase-list">
          {purchases.map((purchase) => {
            const upcoming = new Date(purchase.starts_at) > new Date()
            return (
              <article key={purchase.id} className="purchase">
                <div className="purchase-poster">
                  <Poster title={purchase.title} />
                </div>
                <div className="purchase-main">
                  <span className={upcoming ? 'tag' : 'tag tag-muted'}>
                    {upcoming ? 'Upcoming' : 'Past'}
                  </span>
                  <h2 className="movie-title">{purchase.title}</h2>
                  <p className="muted">
                    {formatDateTime(purchase.starts_at)} · Theater {purchase.theater_id} ·{' '}
                    {purchase.language}
                  </p>
                </div>
                <div className="purchase-side">
                  <span className="purchase-total">{formatMoney(purchase.total_amount)}</span>
                  <span>
                    {purchase.num_tickets} ticket{purchase.num_tickets === 1 ? '' : 's'}
                  </span>
                  <span className="muted">
                    {capitalize(purchase.card_type)} **** {purchase.card_last_digits}
                  </span>
                  <span className="muted">
                    Bought {formatDateTime(purchase.purchased_at)} · #{purchase.id}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
