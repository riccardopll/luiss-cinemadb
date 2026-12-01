import { createBrowserRouter } from 'react-router'
import { LoadingScreen } from '@/components/loading-screen'
import { AdminOnly, ClientOnly, HomeRedirect, RequireSession } from '@/components/route-guards'
import { LoginPage } from '@/pages/login'
import { PurchasesPage } from '@/pages/purchases'
import { ScreeningsPage } from '@/pages/screenings'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireSession />,
    hydrateFallbackElement: <LoadingScreen />,
    children: [
      {
        element: <ClientOnly />,
        children: [
          { path: '/screenings', element: <ScreeningsPage /> },
          { path: '/purchases', element: <PurchasesPage /> },
        ],
      },
      {
        element: <AdminOnly />,
        children: [
          {
            path: '/admin',
            lazy: async () => {
              const { DashboardPage } = await import('@/pages/admin/dashboard')
              return { Component: DashboardPage }
            },
          },
        ],
      },
    ],
  },
  { path: '*', element: <HomeRedirect /> },
])
