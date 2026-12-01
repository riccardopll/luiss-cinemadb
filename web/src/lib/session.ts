import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { api, type User } from '@/lib/api'
import { queries } from '@/lib/queries'

export function useSession() {
  return useSuspenseQuery(queries.session).data
}

export function homeFor(user: User) {
  return user.role === 'admin' ? '/admin' : '/screenings'
}

function useStartSession() {
  const queryClient = useQueryClient()
  return (user: User | null) => {
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'session' })
    queryClient.setQueryData(queries.session.queryKey, { user, expired: false })
  }
}

export function useLogin() {
  const startSession = useStartSession()
  return useMutation({ mutationFn: api.login, onSuccess: startSession })
}

export function useLogout() {
  const startSession = useStartSession()
  return useMutation({ mutationFn: api.logout, onSuccess: () => startSession(null) })
}
