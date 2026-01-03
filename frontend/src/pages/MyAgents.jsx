import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'
import { agentService } from '../services/agentService'
import { useAuth } from '../hooks/useAuth'

const MyAgents = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterCategory, setFilterCategory] = useState('all')

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }

    fetchMyAgents()
  }, [user, navigate])

  const fetchMyAgents = async () => {
    try {
      const userId = user?.id || user?._id
      
      if (!userId) {
        console.warn('No user ID available')
        setAgents([])
        setLoading(false)
        return
      }

      const response = await agentService.getUserAgents(userId)
      setAgents(response?.agents || [])
      setError(null)
    } catch (error) {
      console.error('Failed to fetch agents:', error)
      setError(error.message)
      setAgents([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (agentId, agentName) => {
    if (!window.confirm(`Delete "${agentName}"? This action cannot be undone.`)) {
      return
    }

    try {
      await agentService.deleteAgent(agentId)
      setAgents(agents.filter(a => a._id !== agentId))
    } catch (error) {
      alert('Failed to delete agent: ' + error.message)
    }
  }

  const categories = ['all', 'content', 'productivity', 'customer-service', 'data-analysis', 'marketing', 'development', 'sales', 'other']
  
  const filteredAgents = filterCategory === 'all' 
    ? agents 
    : agents.filter(a => a.category === filterCategory)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-light via-white to-blue-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#3F9AAE] to-primary text-white py-16">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-3 font-pacifico">
                My AI Agents
              </h1>
              <p className="text-xl text-gray-200">
                {agents.length} {agents.length === 1 ? 'agent' : 'agents'} powering your workflows
              </p>
            </div>
            <Link to="/upload-agent">
              <Button variant="secondary" size="lg" className="bg-white text-primary hover:bg-gray-100 shadow-xl">
                <svg className="w-5 h-5 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create New Agent
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container-custom py-12">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p className="font-semibold">Error loading agents</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Category Filter */}
        {agents.length > 0 && (
          <div className="mb-10">
            <div className="flex flex-wrap gap-3">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setFilterCategory(category)}
                  className={`px-6 py-2.5 rounded-full font-medium transition-all duration-300 ${
                    filterCategory === category
                      ? 'bg-primary text-white shadow-lg scale-105'
                      : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
                  }`}
                >
                  {category === 'all' ? 'All Agents' : category.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {agents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-64 h-64 mb-8 relative">
              {/* Animated illustration */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent-blue/10 rounded-full animate-pulse"></div>
              <div className="absolute inset-8 bg-gradient-to-br from-primary/20 to-accent-blue/20 rounded-full animate-pulse delay-75"></div>
              <div className="absolute inset-16 flex items-center justify-center">
                <svg className="w-32 h-32 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-primary mb-3">No Agents Yet</h2>
            <p className="text-gray-600 text-lg mb-8 text-center max-w-md">
              Start building your AI-powered automation by creating your first agent
            </p>
            
            <div className="flex gap-4">
              <Link to="/upload-agent">
                <Button variant="primary" size="lg" className="shadow-xl">
                  <svg className="w-5 h-5 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Your First Agent
                </Button>
              </Link>
              
              <Link to="/agents">
                <Button variant="secondary" size="lg">
                  Browse Templates
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          /* Agent Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAgents.map((agent, index) => (
              <div
                key={agent._id}
                className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-2"
                style={{
                  animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`
                }}
              >
                {/* Gradient Header */}
                <div className="h-32 bg-gradient-to-br from-[#3F9AAE] to-primary relative">
                  <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full -translate-x-20 -translate-y-20"></div>
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-white rounded-full translate-x-16 translate-y-16"></div>
                  </div>
                  
                  {/* Premium Badge */}
                  {agent.isPremium && (
                    <div className="absolute top-4 right-4">
                      <Badge variant="premium" className="shadow-lg">
                        <svg className="w-3 h-3 mr-1 inline-block" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        Premium
                      </Badge>
                    </div>
                  )}
                  
                  {/* Agent Icon */}
                  <div className="absolute -bottom-10 left-6">
                    <div className="w-20 h-20 bg-white rounded-2xl shadow-xl flex items-center justify-center text-3xl font-bold text-primary border-4 border-white">
                      {agent.name?.charAt(0) || '?'}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 pt-14">
                  <h3 className="text-xl font-bold text-primary mb-2 group-hover:text-accent-blue transition-colors">
                    {agent.name || 'Untitled Agent'}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {agent.description || 'No description available'}
                  </p>

                  {/* Tags */}
                  {agent.tags && agent.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {agent.tags.slice(0, 3).map((tag, i) => (
                        <span 
                          key={i}
                          className="px-3 py-1 bg-light text-gray-700 rounded-full text-xs font-medium"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Stats - FIXED */}
                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-500 pt-4 border-t">
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-yellow-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {(agent.ratings?.average || agent.rating || 0).toFixed(1)}
                    </div>
                    <div className="flex items-center">
                      <svg className="w-4 h-4 text-accent-blue mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      {agent.usage?.totalExecutions || agent.usageCount || 0} uses
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Link to={`/agent/${agent._id}`} className="flex-1">
                      <button className="w-full bg-primary hover:bg-primary-dark text-white py-2.5 rounded-lg font-medium transition-all duration-300 shadow-md hover:shadow-lg">
                        Open Agent
                      </button>
                    </Link>
                    
                    <button
                      onClick={() => navigate(`/agent/${agent._id}/edit`)}
                      className="px-4 py-2.5 bg-light hover:bg-gray-200 text-primary rounded-lg transition-all duration-300"
                      title="Edit"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    
                    <button
                      onClick={() => handleDelete(agent._id, agent.name)}
                      className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-all duration-300"
                      title="Delete"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Hover Effect Overlay */}
                <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary rounded-2xl transition-all duration-300 pointer-events-none"></div>
              </div>
            ))}
          </div>
        )}

        {/* No Results in Filter */}
        {agents.length > 0 && filteredAgents.length === 0 && (
          <div className="text-center py-20">
            <div className="w-32 h-32 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">No agents found</h3>
            <p className="text-gray-500">Try selecting a different category</p>
          </div>
        )}
      </div>

      {/* Add animation keyframes */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}

export default MyAgents
