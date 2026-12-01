export type Role = 'client' | 'admin'

export type User = {
  id: number
  role: Role
  name: string | null
}

export type Credentials = {
  email: string
  password: string
}

export type Screening = {
  id: number
  title: string
  theater_id: number
  starts_at: string
  language: string
  ticket_price: number
  available_seats: number
  supports_3d: number
  has_enhanced_sound: number
}

export type ScreeningFilters = {
  title?: string
  genre?: string
  language?: string
  day?: string
  start_time?: string
}

export type Purchase = {
  id: number
  purchased_at: string
  title: string
  theater_id: number
  starts_at: string
  language: string
  num_tickets: number
  total_amount: number
  card_type: CardType
  card_last_digits: string
}

export type PurchaseRequest = {
  screening_id: number
  payment_method_id: number
  num_tickets: number
}

export type PurchaseReceipt = {
  id: number
  num_tickets: number
  total_amount: number
}

export type CardType = 'credit' | 'debit'

export type PaymentMethod = {
  id: number
  type: CardType
  card_number: string
  billing_address: string | null
}

export type NewPaymentMethod = {
  type: CardType
  card_number: string
  billing_address: string | null
}

export type Recommendation = {
  id: number
  title: string
  similarity: number
  score: number
}

export type Movie = {
  id: number
  title: string
  running_time_minutes: number
}

export type Theater = {
  id: number
  max_occupancy: number
  supports_3d: number
  has_enhanced_sound: number
}

export type ScheduledScreening = {
  id: number
  title: string
  theater_id: number
  language: string
  starts_at: string
  ends_at: string
}

export type ScreeningCapacity = {
  id: number
  title: string
  theater_id: number
  starts_at: string
  tickets_sold: number
  max_occupancy: number
  remaining_seats: number
  occupancy_percent: number
}

export type MovieReport = {
  title: string
  screenings: number
  tickets_sold: number
  average_occupancy_percent: number | null
  revenue: number
}

export type DailySales = {
  day: string
  tickets_sold: number
  revenue: number
}

export type NewScreening = {
  movie_id: number
  theater_id: number
  language: string
  starts_at: string
}

type ValidationIssue = {
  loc?: (string | number)[]
  msg: string
}

type ErrorBody = {
  detail?: string | ValidationIssue[]
}

export class ApiError extends Error {
  status: number
  path: string

  constructor(message: string, status: number, path: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.path = path
  }
}

function errorMessage(body: ErrorBody | null, status: number) {
  const detail = body?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail.map((issue) => `${issue.loc?.at(-1)}: ${issue.msg}`).join('; ')
  }
  return `Something went wrong (HTTP ${status}). Is the API running?`
}

async function request<Data>(path: string, method = 'GET', body?: unknown): Promise<Data> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(errorMessage(data, response.status), response.status, path)
  return data
}

export const LOGIN_PATH = '/auth/login'

export const api = {
  session: () => request<User>('/auth/me'),
  login: (credentials: Credentials) => request<User>(LOGIN_PATH, 'POST', credentials),
  logout: () => request<null>('/auth/logout', 'POST'),

  screenings: (filters: ScreeningFilters) =>
    request<Screening[]>(`/screenings?${new URLSearchParams(filters)}`),
  genres: () => request<string[]>('/genres'),
  languages: () => request<string[]>('/languages'),

  purchases: () => request<Purchase[]>('/purchases'),
  buyTickets: (purchase: PurchaseRequest) =>
    request<PurchaseReceipt>('/purchases', 'POST', purchase),

  paymentMethods: () => request<PaymentMethod[]>('/payment-methods'),
  addPaymentMethod: (paymentMethod: NewPaymentMethod) =>
    request<{ id: number }>('/payment-methods', 'POST', paymentMethod),
  removePaymentMethod: (id: number) => request<null>(`/payment-methods/${id}`, 'DELETE'),

  recommend: (description: string) =>
    request<Recommendation[]>('/recommendations', 'POST', { description }),

  movies: () => request<Movie[]>('/admin/movies'),
  movieLanguages: (movieId: number) => request<string[]>(`/admin/movies/${movieId}/languages`),
  theaters: () => request<Theater[]>('/admin/theaters'),
  schedule: () => request<ScheduledScreening[]>('/admin/screenings'),
  capacity: () => request<ScreeningCapacity[]>('/admin/capacity'),
  analytics: () => request<MovieReport[]>('/admin/analytics'),
  sales: () => request<DailySales[]>('/admin/sales'),
  addScreening: (screening: NewScreening) =>
    request<{ id: number }>('/admin/screenings', 'POST', screening),
}
