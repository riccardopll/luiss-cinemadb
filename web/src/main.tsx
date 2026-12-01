import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from '@/app'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ApiError, LOGIN_PATH } from '@/lib/api'
import { queries } from '@/lib/queries'

function endExpiredSession(error: Error) {
  if (!(error instanceof ApiError) || error.status !== 401 || error.path === LOGIN_PATH) return
  queryClient.setQueryData(queries.session.queryKey, { user: null, expired: true })
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: endExpiredSession }),
  mutationCache: new MutationCache({ onError: endExpiredSession }),
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <App />
      </TooltipProvider>
    </QueryClientProvider>
  </StrictMode>,
)
