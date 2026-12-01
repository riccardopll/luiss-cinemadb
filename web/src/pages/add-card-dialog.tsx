import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { ErrorAlert } from '@/components/error-alert'
import { Field } from '@/components/field'
import { SegmentedControl } from '@/components/segmented-control'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { api, type CardType } from '@/lib/api'
import { fieldLabelId } from '@/lib/field'
import { queries } from '@/lib/queries'

const TYPE_FIELD = 'card-type'
const CARD_TYPES: { value: CardType; label: string }[] = [
  { value: 'credit', label: 'Credit' },
  { value: 'debit', label: 'Debit' },
]

type AddCardDialogProps = {
  onClose: () => void
  onAdded: () => void
}

export function AddCardDialog({ onClose, onAdded }: AddCardDialogProps) {
  const queryClient = useQueryClient()
  const [type, setType] = useState<CardType>('credit')
  const [cardNumber, setCardNumber] = useState('')
  const [billingAddress, setBillingAddress] = useState('')

  const addCard = useMutation({
    mutationFn: api.addPaymentMethod,
    onSuccess: async () => {
      await queryClient.invalidateQueries(queries.paymentMethods)
      onAdded()
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    addCard.mutate({
      type,
      card_number: cardNumber,
      billing_address: billingAddress || null,
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a card</DialogTitle>
          <DialogDescription className="sr-only">
            Add a credit or debit card to pay for tickets.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <Field label="Type" htmlFor={TYPE_FIELD}>
            <SegmentedControl
              id={TYPE_FIELD}
              labelledBy={fieldLabelId(TYPE_FIELD)}
              value={type}
              options={CARD_TYPES}
              onChange={setType}
            />
          </Field>
          <Field label="Card number" htmlFor="card-number">
            <Input
              id="card-number"
              inputMode="numeric"
              autoComplete="off"
              value={cardNumber}
              onChange={(event) => setCardNumber(event.target.value)}
              required
            />
          </Field>
          <Field label="Billing address (optional)" htmlFor="billing-address">
            <Input
              id="billing-address"
              autoComplete="off"
              value={billingAddress}
              onChange={(event) => setBillingAddress(event.target.value)}
            />
          </Field>
          <ErrorAlert message={addCard.error?.message} />
          <Button type="submit" size="lg" className="mt-1" disabled={addCard.isPending}>
            {addCard.isPending ? 'Adding…' : 'Add card'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
