import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api.js'
import ErrorMessage from '../components/ErrorMessage.jsx'
import Modal from '../components/Modal.jsx'
import Poster from '../components/Poster.jsx'
import { capitalize, formatDateTime, formatMoney } from '../format.js'

export default function BuyTicketsModal({ screening, onClose, onPurchased }) {
  const [paymentMethods, setPaymentMethods] = useState(null)
  const [paymentMethodId, setPaymentMethodId] = useState('')
  const [numTickets, setNumTickets] = useState(1)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [purchase, setPurchase] = useState(null)

  useEffect(() => {
    api('/payment-methods')
      .then((methods) => {
        setPaymentMethods(methods)
        if (methods.length > 0) setPaymentMethodId(String(methods[0].id))
      })
      .catch((err) => setError(err.message))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const result = await api('/purchases', {
        method: 'POST',
        body: {
          screening_id: screening.id,
          payment_method_id: Number(paymentMethodId),
          num_tickets: numTickets === '' ? null : Number(numTickets),
        },
      })
      setPurchase(result)
      onPurchased()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Buy tickets" onClose={onClose}>
      <div className="buy-summary">
        <div className="buy-poster">
          <Poster title={screening.title} />
        </div>
        <div>
          <h3 className="movie-title">{screening.title}</h3>
          <p className="muted">
            {formatDateTime(screening.starts_at)}
            <br />
            Theater {screening.theater_id} · {screening.language}
            {screening.supports_3d ? ' · 3D' : ''}
            {screening.has_enhanced_sound ? ' · Enhanced sound' : ''}
            <br />
            {formatMoney(screening.ticket_price)} per ticket · {screening.available_seats} seats
            left
          </p>
        </div>
      </div>

      {purchase ? (
        <div className="form">
          <p className="success">
            Purchase #{purchase.id} confirmed: {purchase.num_tickets} ticket
            {purchase.num_tickets === 1 ? '' : 's'} for {formatMoney(purchase.total_amount)}.
          </p>
          <button onClick={onClose}>Done</button>
        </div>
      ) : paymentMethods === null ? (
        <>
          <ErrorMessage error={error} />
          {!error && <p className="muted">Loading your payment methods…</p>}
        </>
      ) : paymentMethods.length === 0 ? (
        <p className="error">
          You have no payment methods yet. <Link to="/payment-methods">Add a card</Link> first.
        </p>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <label>
            Payment method
            <select
              value={paymentMethodId}
              onChange={(event) => setPaymentMethodId(event.target.value)}
            >
              {paymentMethods.map((method) => (
                <option key={method.id} value={method.id}>
                  {capitalize(method.type)} {method.card_number}
                </option>
              ))}
            </select>
          </label>
          <label>
            Number of tickets
            <input
              type="number"
              min="1"
              value={numTickets}
              onChange={(event) => setNumTickets(event.target.value)}
            />
          </label>
          <p className="buy-total">
            Total <strong>{formatMoney(screening.ticket_price * (Number(numTickets) || 0))}</strong>
          </p>
          <ErrorMessage error={error} />
          <button type="submit" disabled={busy}>
            {busy ? 'Buying…' : 'Buy tickets'}
          </button>
        </form>
      )}
    </Modal>
  )
}
