import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import './index.css'
import LoginForm from './components/auth/LoginForm'
import RegisterForm from './components/auth/RegisterForm'
// Pages
import Home from './pages/Home'
import Agents from './pages/Agents'
import AgentDetail from './pages/AgentDetail'
import MyAgents from './pages/MyAgents'
import UploadAgent from './pages/UploadAgent'
import Subscription from './pages/Subscription'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Checkout from './pages/Checkout'

// Auth Provider
import { AuthProvider } from './context/AuthContext'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Home />
      },
      {
        path: 'agents',
        element: <Agents />
      },
      {
        path: 'agent/:id',
        element: <AgentDetail />
      },
      {
        path: 'my-agents',
        element: <MyAgents />
      },
      {
        path: 'upload-agent',
        element: <UploadAgent />
      },
      {
        path: 'subscription',
        element: <Subscription />
      },
      {
        path: 'dashboard',
        element: <Dashboard />
      },
      {
        path: 'settings',
        element: <Settings />
      },
      {
  path: 'checkout',
  element: <Checkout />
},
      // Add to router configuration:
{
  path: 'login',
  element: <LoginForm />
},
{
  path: 'register',
  element: <RegisterForm />
}
    ]
  }
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>,
)
