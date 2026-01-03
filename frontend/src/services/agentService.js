import { apiService } from './api'

class AgentService {
  async getAllAgents(filters = {}) {
    try {
      const queryParams = new URLSearchParams(filters).toString()
      const response = await apiService.get(`/agents?${queryParams}`)
      if (response.success) {
        return {
          success: true,
          agents: response.data,
          pagination: response.pagination
        }
      }
      throw new Error(response.message || 'Failed to fetch agents')
    } catch (error) {
      console.error('Error fetching agents:', error)
      throw error
    }
  }

  async getAgentById(id) {
    try {
      const response = await apiService.get(`/agents/${id}`)
      if (response.success) {
        return {
          success: true,
          agent: response.data
        }
      }
      throw new Error(response.message || 'Failed to fetch agent')
    } catch (error) {
      console.error('Error fetching agent:', error)
      throw error
    }
  }

  async getUserAgents(userId) {
    try {
      const response = await apiService.get(`/users/${userId}/agents`)
      if (response.success) {
        return {
          success: true,
          agents: response.data
        }
      }
      throw new Error(response.message || 'Failed to fetch user agents')
    } catch (error) {
      console.error('Error fetching user agents:', error)
      throw error
    }
  }

  async createAgent(agentData) {
    try {
      const response = await apiService.post('/agents', agentData)
      if (response.success) {
        return {
          success: true,
          agent: response.data
        }
      }
      throw new Error(response.message || 'Failed to create agent')
    } catch (error) {
      console.error('Error creating agent:', error)
      throw error
    }
  }

  async updateAgent(id, agentData) {
    try {
      const response = await apiService.put(`/agents/${id}`, agentData)
      if (response.success) {
        return {
          success: true,
          agent: response.data
        }
      }
      throw new Error(response.message || 'Failed to update agent')
    } catch (error) {
      console.error('Error updating agent:', error)
      throw error
    }
  }

  async deleteAgent(id) {
    try {
      const response = await apiService.delete(`/agents/${id}`)
      if (response.success) {
        return {
          success: true,
          message: response.message
        }
      }
      throw new Error(response.message || 'Failed to delete agent')
    } catch (error) {
      console.error('Error deleting agent:', error)
      throw error
    }
  }

  async executeAgent(agentId, executionData) {
    try {
      const response = await apiService.post(`/agents/${agentId}/execute`, executionData)
      if (response.success) {
        return {
          success: true,
          output: response.data.output || response.data,
          token_usage: response.data.token_usage
        }
      }
      throw new Error(response.message || 'Failed to execute agent')
    } catch (error) {
      console.error('Error executing agent:', error)
      throw error
    }
  }
}

export const agentService = new AgentService()
