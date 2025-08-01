import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import App from './App.tsx'
import Home from './pages/Home.tsx'
import Login from './pages/Login.tsx'
import Signup from './pages/Signup.tsx'
import Booking from './pages/Booking.tsx'
import Services from './pages/Services.tsx'
import ErrorPage from './pages/ErrorPage.tsx'
import BookingConfirmation from './pages/BookingConfirmation.tsx'
import { ProtectedRoute } from './components/forms/auth/ProtectedRoute.tsx'
import MeusAgendamentos from './pages/MeusAgendamentos';
import RedefinirSenha from './pages/RedefinirSenha';

import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Admin from './pages/Admin.tsx'
import { AdminAnalytics } from './components/admin/AdminAnalytics.tsx'
import AdminSettings from './pages/AdminSettings.tsx'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage/>,
    children: [
      {
        index: true,
        element: <Home/>,
      },
      {
        path: "/entrar",
        element: <Login/>,
      },
      {
        path: "/cadastrar",
        element: <Signup />,
      },
      {
        path: "/agendamento",
        element: <ProtectedRoute><Booking/></ProtectedRoute>,
      },
      {
        path: "/servicos",
        element: <Services/>
      },
      {
        path: "/agendamento/confirmacao",
        element: <ProtectedRoute><BookingConfirmation/></ProtectedRoute>
      },
      {
      path: "/admin",
      element: <ProtectedRoute allowedRoles={["admin", "staff"]}><Admin/></ProtectedRoute>
      },
      {
      path: "/admin/analytics",
      element: <ProtectedRoute allowedRoles={["admin", "staff"]}><AdminAnalytics/></ProtectedRoute>
      },
      {
      path: "/admin/settings",
      element: <ProtectedRoute allowedRoles={["admin"]} adminOnlyRedirectToAdmin={true}><AdminSettings/></ProtectedRoute>
      },
      {
      path: "/meus-agendamentos",
      element: <ProtectedRoute><MeusAgendamentos/></ProtectedRoute>
      },
      {
      path: "/redefinir-senha",
      element: <RedefinirSenha/>
      },
    ]
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router}/>
    </AuthProvider>
  </StrictMode>,
)
