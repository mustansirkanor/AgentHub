import { useState, useEffect } from 'react'
import AgentGrid from '../components/agents/AgentGrid'
import AgentSearch from '../components/agents/AgentSearch'
import { agentService } from '../services/agentService'
import { useAuth } from '../hooks/useAuth'

const Agents = () => {
  const { user } = useAuth()
  const [agents, setAgents] = useState([])
  const [filteredAgents, setFilteredAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  // Load real agents from backend
  useEffect(() => {
    let mounted = true
    const fetchAgents = async () => {
      try {
        setLoading(true)
        const res = await agentService.getAllAgents()
        if (res && res.success && mounted) {
          setAgents(res.agents || [])
          setFilteredAgents(res.agents || [])
        }
      } catch (err) {
        console.error('Failed to load agents:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchAgents()

    return () => { mounted = false }
  }, [])

  // Filter agents based on search and category
  useEffect(() => {
    let filtered = agents

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(agent => 
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Filter by category
    if (categoryFilter) {
      filtered = filtered.filter(agent => agent.category === categoryFilter)
    }

    // Premium access is handled per-card (locked UI) based on user's subscription

    setFilteredAgents(filtered)
  }, [searchTerm, categoryFilter, agents, user])

  const handleSearch = (term) => {
    setSearchTerm(term)
  }

  const handleFilter = (category) => {
    setCategoryFilter(category)
  }

  return (
    <div className="min-h-screen py-12 bg-light">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            Explore AI Agents
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover powerful AI agents for every use case. Choose from hundreds 
            of pre-built agents or create your own.
          </p>
        </div>

        {/* Search and Filter */}
        <AgentSearch onSearch={handleSearch} onFilter={handleFilter} />

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing <span className="font-semibold">{filteredAgents.length}</span> agents
            {categoryFilter && ` in ${categoryFilter}`}
          </p>
        </div>

        {/* Agent Grid */}
        <AgentGrid agents={filteredAgents} loading={loading} user={user} />
      </div>
    </div>
  )
}

export default Agents
