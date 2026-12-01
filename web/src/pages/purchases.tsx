import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { EmptyState } from '@/components/empty-state'
import { ErrorAlert } from '@/components/error-alert'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { capitalize, formatDateTime, formatDay, formatMoney, formatTime } from '@/lib/format'
import { queries } from '@/lib/queries'
import { PaymentMethods } from '@/pages/payment-methods'

export function PurchasesPage() {
  const purchases = useQuery(queries.purchases)

  return (
    <div className="grid grid-cols-1 gap-12">
      <section className="min-w-0">
        <PageHeader title="My tickets" />
        {purchases.isPending ? (
          <Skeleton className="h-80" />
        ) : purchases.isError ? (
          <ErrorAlert message={purchases.error.message} />
        ) : purchases.data.length === 0 ? (
          <EmptyState
            action={
              <Button asChild>
                <Link to="/screenings">Browse screenings</Link>
              </Button>
            }
          >
            No tickets yet.
          </EmptyState>
        ) : (
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Purchased</TableHead>
                  <TableHead>Purchase</TableHead>
                  <TableHead>Movie</TableHead>
                  <TableHead>Screening</TableHead>
                  <TableHead>Theater</TableHead>
                  <TableHead>Language</TableHead>
                  <TableHead className="text-right">Tickets</TableHead>
                  <TableHead>Paid with</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchases.data.map((purchase) => (
                  <TableRow key={purchase.id}>
                    <TableCell>
                      {formatDay(purchase.purchased_at.slice(0, 10))}
                      <span className="text-muted-foreground">
                        , {formatTime(purchase.purchased_at)}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">#{purchase.id}</TableCell>
                    <TableCell className="font-semibold">{purchase.title}</TableCell>
                    <TableCell>{formatDateTime(purchase.starts_at)}</TableCell>
                    <TableCell className="text-muted-foreground">{purchase.theater_id}</TableCell>
                    <TableCell className="text-muted-foreground">{purchase.language}</TableCell>
                    <TableCell className="text-right tabular-nums">{purchase.num_tickets}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {capitalize(purchase.card_type)} •••• {purchase.card_last_digits}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatMoney(purchase.total_amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </section>
      <PaymentMethods />
    </div>
  )
}
