import { useQuery } from '@tanstack/react-query'
import { RouterProvider } from 'react-router/dom'
import { ErrorAlert } from '@/components/error-alert'
import { LoadingScreen } from '@/components/loading-screen'
import { queries } from '@/lib/queries'
import { router } from '@/router'

export function App() {
  const session = useQuery(queries.session)

  if (session.isPending) return <LoadingScreen />
  if (session.isError) {
    return (
      <div className="mx-auto max-w-md p-8">
        <ErrorAlert message={session.error.message} />
      </div>
    )
  }
  return <RouterProvider router={router} />
}
