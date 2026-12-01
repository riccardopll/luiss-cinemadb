import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { ErrorAlert } from '@/components/error-alert'
import { Field } from '@/components/field'
import { NumberStepper } from '@/components/number-stepper'
import { Poster } from '@/components/poster'
import { SuccessAlert } from '@/components/success-alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { api, type Screening } from '@/lib/api'
import {
  capitalize,
  formatCardNumber,
  formatDateTime,
  formatMoney,
  plural,
  theaterFeatures,
} from '@/lib/format'
import { queries } from '@/lib/queries'
import { PAYMENT_METHODS_ANCHOR } from '@/pages/payment-methods'

type BuyTicketsDialogProps = {
  screening: Screening
  onClose: () => void
}

export function BuyTicketsDialog({ screening, onClose }: BuyTicketsDialogProps) {
  const queryClient = useQueryClient()
  const paymentMethods = useQuery(queries.paymentMethods)
  const [chosenPaymentMethodId, setChosenPaymentMethodId] = useState<string>()
  const [numTickets, setNumTickets] = useState('1')
  const paymentMethodId = chosenPaymentMethodId ?? String(paymentMethods.data?.[0]?.id ?? '')

  const purchase = useMutation({
    mutationFn: api.buyTickets,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['screenings'] }),
        queryClient.invalidateQueries(queries.purchases),
      ]),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    purchase.mutate({
      screening_id: screening.id,
      payment_method_id: Number(paymentMethodId),
      num_tickets: Number(numTickets),
    })
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Buy tickets</DialogTitle>
          <DialogDescription className="sr-only">
            Choose a payment method and the number of tickets for {screening.title}.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-5">
          <Poster title={screening.title} className="w-24 shrink-0" />
          <div className="grid content-center gap-1.5">
            <h3 className="text-lg leading-snug font-semibold tracking-tight">{screening.title}</h3>
            <p className="font-medium text-gold">{formatDateTime(screening.starts_at)}</p>
            <p className="text-muted-foreground">
              {[screening.language, `theater ${screening.theater_id}`, ...theaterFeatures(screening)].join(', ')}
            </p>
            <p className="text-muted-foreground">
              {formatMoney(screening.ticket_price)} per ticket,{' '}
              {plural(screening.available_seats, 'seat')} left
            </p>
          </div>
        </div>

        {purchase.isSuccess ? (
          <>
            <SuccessAlert>
              Purchase #{purchase.data.id} confirmed: {plural(purchase.data.num_tickets, 'ticket')}{' '}
              for {formatMoney(purchase.data.total_amount)}.
            </SuccessAlert>
            <Button size="lg" onClick={onClose}>
              Done
            </Button>
          </>
        ) : paymentMethods.isPending ? (
          <div className="grid gap-5" role="status" aria-label="Loading your payment methods">
            <Skeleton className="h-10 rounded-md" />
            <Skeleton className="h-12 rounded-md" />
          </div>
        ) : paymentMethods.isError ? (
          <ErrorAlert message={paymentMethods.error.message} />
        ) : paymentMethods.data.length === 0 ? (
          <>
            <ErrorAlert message="No cards yet. Add one before buying tickets." />
            <Button asChild size="lg">
              <Link to={`/purchases#${PAYMENT_METHODS_ANCHOR}`}>Add a card</Link>
            </Button>
          </>
        ) : (
          <form className="grid gap-5" onSubmit={handleSubmit}>
            <Field label="Payment method" htmlFor="payment-method">
              <Select value={paymentMethodId} onValueChange={setChosenPaymentMethodId}>
                <SelectTrigger id="payment-method" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.data.map((method) => (
                    <SelectItem key={method.id} value={String(method.id)}>
                      {capitalize(method.type)} {formatCardNumber(method.card_number)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="num-tickets">Tickets</Label>
              <NumberStepper
                id="num-tickets"
                value={numTickets}
                lowest={1}
                unit="ticket"
                onChange={setNumTickets}
              />
            </div>
            <p className="flex items-baseline justify-between border-t pt-5">
              <span className="text-muted-foreground">Total</span>
              <strong className="text-3xl leading-none font-semibold tracking-tight">
                {formatMoney(screening.ticket_price * (Number(numTickets) || 0))}
              </strong>
            </p>
            <ErrorAlert message={purchase.error?.message} />
            <Button type="submit" size="lg" disabled={purchase.isPending}>
              {purchase.isPending ? 'Buying…' : 'Buy tickets'}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
