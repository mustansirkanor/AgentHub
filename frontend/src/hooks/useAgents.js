import { useState, useEffect } from 'react'
import { agentService } from '../services/agentService'

export const useAgents = (filters = {}) => {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        setLoading(true)
        const response = await agentService.getAllAgents(filters)
        setAgents(response.agents)
        setError(null)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAgents()
  }, [JSON.stringify(filters)])

  return { agents, loading, error }
}
