import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PlusIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { ErrorAlert } from '@/components/error-alert'
import { SectionHeader } from '@/components/section-header'
import { SuccessAlert } from '@/components/success-alert'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { api, type PaymentMethod } from '@/lib/api'
import { capitalize, formatCardNumber } from '@/lib/format'
import { queries } from '@/lib/queries'
import { cn } from '@/lib/utils'
import { AddCardDialog } from '@/pages/add-card-dialog'

export const PAYMENT_METHODS_ANCHOR = 'payment-methods'

const CARD_GRID = 'grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-4'
const CARD_TILE_HEIGHT = 'h-36'

export function PaymentMethods() {
  const queryClient = useQueryClient()
  const paymentMethods = useQuery(queries.paymentMethods)
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const { hash } = useLocation()
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    if (hash === `#${PAYMENT_METHODS_ANCHOR}`) section.current?.scrollIntoView()
  }, [hash])

  const removeCard = useMutation({
    mutationFn: (method: PaymentMethod) => api.removePaymentMethod(method.id),
    onMutate: () => setNotice(null),
    onSuccess: async (_, method) => {
      setNotice(`Card ${formatCardNumber(method.card_number)} removed.`)
      await queryClient.invalidateQueries(queries.paymentMethods)
    },
  })

  function openDialog() {
    removeCard.reset()
    setNotice(null)
    setAdding(true)
  }

  function handleAdded() {
    setAdding(false)
    setNotice('Card added.')
  }

  return (
    <section ref={section} id={PAYMENT_METHODS_ANCHOR} className="min-w-0 scroll-mt-28">
      <SectionHeader title="Payment methods" />
      {paymentMethods.isError ? (
        <ErrorAlert message={paymentMethods.error.message} />
      ) : (
        <div className={CARD_GRID}>
          {paymentMethods.isPending ? (
            <Skeleton className={CARD_TILE_HEIGHT} />
          ) : (
            paymentMethods.data.map((method) => (
              <article
                key={method.id}
                className={cn(CARD_TILE_HEIGHT, 'flex flex-col rounded-xl bg-card p-5 ring-1 ring-border')}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">{capitalize(method.type)}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-my-1.5 -mr-2 hover:bg-destructive/15 hover:text-destructive"
                    onClick={() => removeCard.mutate(method)}
                    disabled={removeCard.isPending}
                  >
                    Remove
                  </Button>
                </div>
                <p className="mt-2 text-xl font-semibold tabular-nums">
                  {formatCardNumber(method.card_number)}
                </p>
                <p className="mt-auto truncate text-sm text-muted-foreground">
                  {method.billing_address ?? 'No billing address'}
                </p>
              </article>
            ))
          )}
          <button
            type="button"
            className={cn(
              CARD_TILE_HEIGHT,
              'flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-input text-sm font-semibold text-muted-foreground outline-none transition-colors hover:border-gold/60 hover:bg-input/20 hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
            )}
            onClick={openDialog}
          >
            <PlusIcon className="size-4" />
            Add card
          </button>
        </div>
      )}
      <div className="mt-4 grid gap-4 empty:hidden">
        <ErrorAlert message={removeCard.error?.message} />
        {notice && <SuccessAlert>{notice}</SuccessAlert>}
      </div>
      {adding && <AddCardDialog onClose={() => setAdding(false)} onAdded={handleAdded} />}
    </section>
  )
}
