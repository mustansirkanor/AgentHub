import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Button from '../ui/Button'

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-[#3F9AAE] text-white shadow-lg sticky top-0 z-50">
      <div className="container-custom py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <h1 className="text-2xl font-pacifico text-white">
              AgentHub
            </h1>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/agents" 
              className="hover:text-[#005460] hover:underline transition-colors"
            >
              Explore Agents
            </Link>
            {isAuthenticated && (
              <>
                <Link 
                  to="/my-agents" 
                  className="hover:text-[#005460] hover:underline transition-colors"
                >
                  My Agents
                </Link>
                <Link 
                  to="/dashboard" 
                  className="hover:text-[#005460] hover:underline transition-colors"
                >
                  Dashboard
                </Link>
              </>
            )}
            <Link 
              to="/subscription" 
              className="hover:text-[#005460] hover:underline transition-colors"
            >
              Pricing
            </Link>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link to="/settings">
                  <Button variant="secondary" size="sm">
                    Settings
                  </Button>
                </Link>
                <Button variant="secondary" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="secondary" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant='secondary' size="sm">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
