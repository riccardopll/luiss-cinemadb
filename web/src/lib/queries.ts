import { queryOptions } from '@tanstack/react-query'
import { api, ApiError, type ScreeningFilters, type User } from '@/lib/api'

export type Session = {
  user: User | null
  expired: boolean
}

async function loadSession(): Promise<Session> {
  try {
    return { user: await api.session(), expired: false }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return { user: null, expired: false }
    throw error
  }
}

export const queries = {
  session: queryOptions({ queryKey: ['session'], queryFn: loadSession, staleTime: Infinity }),

  screenings: (filters: ScreeningFilters) =>
    queryOptions({ queryKey: ['screenings', filters], queryFn: () => api.screenings(filters) }),
  genres: queryOptions({ queryKey: ['genres'], queryFn: api.genres, staleTime: Infinity }),
  languages: queryOptions({ queryKey: ['languages'], queryFn: api.languages, staleTime: Infinity }),

  recommendations: (description: string) =>
    queryOptions({
      queryKey: ['recommendations', description],
      queryFn: () => api.recommend(description),
      staleTime: Infinity,
    }),

  purchases: queryOptions({ queryKey: ['purchases'], queryFn: api.purchases }),
  paymentMethods: queryOptions({ queryKey: ['payment-methods'], queryFn: api.paymentMethods }),

  movies: queryOptions({ queryKey: ['admin', 'movies'], queryFn: api.movies }),
  movieLanguages: (movieId: number) =>
    queryOptions({
      queryKey: ['admin', 'movies', movieId, 'languages'],
      queryFn: () => api.movieLanguages(movieId),
    }),
  theaters: queryOptions({ queryKey: ['admin', 'theaters'], queryFn: api.theaters }),
  schedule: queryOptions({ queryKey: ['admin', 'schedule'], queryFn: api.schedule }),
  capacity: queryOptions({ queryKey: ['admin', 'capacity'], queryFn: api.capacity }),
  analytics: queryOptions({ queryKey: ['admin', 'analytics'], queryFn: api.analytics }),
  sales: queryOptions({ queryKey: ['admin', 'sales'], queryFn: api.sales }),
}
