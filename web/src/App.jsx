import { BrowserRouter, Route, Routes } from 'react-router'
import { AuthProvider, HomeRedirect, RequireUser } from './auth.jsx'
import ClientLayout from './components/ClientLayout.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import Login from './pages/Login.jsx'
import PaymentMethods from './pages/PaymentMethods.jsx'
import Purchases from './pages/Purchases.jsx'
import Recommendations from './pages/Recommendations.jsx'
import Screenings from './pages/Screenings.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <RequireUser>
                <ClientLayout />
              </RequireUser>
            }
          >
            <Route path="/screenings" element={<Screenings />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/purchases" element={<Purchases />} />
            <Route path="/payment-methods" element={<PaymentMethods />} />
          </Route>
          <Route
            path="/admin"
            element={
              <RequireUser>
                <Dashboard />
              </RequireUser>
            }
          />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
