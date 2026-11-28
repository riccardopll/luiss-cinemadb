import { useEffect, useState } from 'react'
import { api } from '../api.js'
import ErrorMessage from '../components/ErrorMessage.jsx'

const emptyCard = { type: 'credit', card_number: '', billing_address: '' }

export default function PaymentMethods() {
  const [methods, setMethods] = useState(null)
  const [listError, setListError] = useState(null)
  const [card, setCard] = useState(emptyCard)
  const [formError, setFormError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)

  async function load() {
    try {
      setMethods(await api('/payment-methods'))
    } catch (err) {
      setListError(err.message)
      setMethods([])
    }
  }

  useEffect(() => {
    load()
  }, [])

  function update(field) {
    return (event) => setCard({ ...card, [field]: event.target.value })
  }

  async function handleAdd(event) {
    event.preventDefault()
    setBusy(true)
    setFormError(null)
    setNotice(null)
    try {
      await api('/payment-methods', {
        method: 'POST',
        body: { ...card, billing_address: card.billing_address || null },
      })
      setCard(emptyCard)
      setNotice('Card added.')
      await load()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove(method) {
    setListError(null)
    setNotice(null)
    try {
      await api(`/payment-methods/${method.id}`, { method: 'DELETE' })
      setNotice(`Card ${method.card_number} removed.`)
      await load()
    } catch (err) {
      setListError(err.message)
    }
  }

  return (
    <>
      <h1 className="page-title">Payment methods</h1>
      <div className="payment-layout">
        <section>
          <h2 className="section-title">Your cards</h2>
          <ErrorMessage error={listError} />
          {methods === null ? (
            <p className="muted">Loading…</p>
          ) : methods.length === 0 ? (
            <p className="muted">You have no payment methods yet.</p>
          ) : (
            <div className="card-list">
              {methods.map((method) => (
                <div key={method.id} className="pay-card">
                  <span className="pay-card-type">{method.type}</span>
                  <span className="pay-card-number">{method.card_number}</span>
                  <span className="pay-card-address">
                    {method.billing_address ?? 'No billing address'}
                  </span>
                  <button className="ghost" onClick={() => handleRemove(method)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
          {notice && <p className="success">{notice}</p>}
        </section>

        <form className="card form" onSubmit={handleAdd}>
          <h2 className="section-title">Add a card</h2>
          <label>
            Type
            <select value={card.type} onChange={update('type')}>
              <option value="credit">Credit</option>
              <option value="debit">Debit</option>
            </select>
          </label>
          <label>
            Card number
            <input
              value={card.card_number}
              onChange={update('card_number')}
              placeholder="13 to 19 digits"
              required
            />
          </label>
          <label>
            Billing address (optional)
            <input value={card.billing_address} onChange={update('billing_address')} />
          </label>
          <ErrorMessage error={formError} />
          <button type="submit" disabled={busy}>
            {busy ? 'Adding…' : 'Add card'}
          </button>
        </form>
      </div>
    </>
  )
}
