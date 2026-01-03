import { useState, useEffect } from 'react'
import { useParams, Link, useLocation } from 'react-router-dom'
import { agentService } from '../services/agentService'
import AgentExecutor from '../components/agents/AgentExecutor'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import Button from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'

const AgentDetail = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const [agent, setAgent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [executing, setExecuting] = useState(false)
  const [gradioUrl, setGradioUrl] = useState(null)
  const [executionError, setExecutionError] = useState(null)

  const renderText = (value) => {
    if (value === null || value === undefined) return ''
    if (typeof value === 'string' || typeof value === 'number') return value
    if (typeof value === 'object') {
      return value.name || value.label || value.email || value._id || JSON.stringify(value)
    }
    return String(value)
  }

  useEffect(() => {
    const loadAgent = async () => {
      try {
        // Prefer agent passed via navigation state (from Explore Agent card)
        const passed = location?.state?.agent
        if (passed) {
          setAgent(passed)
          setLoading(false)
          return
        }

        // Fallback: fetch from API by id
        const res = await agentService.getAgentById(id)
        if (res?.success) {
          setAgent(res.agent)
        } else {
          setAgent(null)
        }
      } catch (err) {
        console.error('Failed to load agent:', err)
        setAgent(null)
      } finally {
        setLoading(false)
      }
    }

    loadAgent()
  }, [id, location])

  const handleExecuteAgent = async () => {
    if (!agent) return
    
    setExecuting(true)
    setExecutionError(null)
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:5000/api/agents/${agent._id}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (data.success && data.data?.gradioUrl) {
        setGradioUrl(data.data.gradioUrl)
        console.log('✓ Agent started:', data.data.gradioUrl)
      } else {
        setExecutionError(data.message || 'Failed to start agent')
      }
    } catch (err) {
      console.error('Execution error:', err)
      setExecutionError('Failed to start agent: ' + err.message)
    } finally {
      setExecuting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!agent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary mb-4">Agent Not Found</h2>
          <Link to="/agents" className="text-accent-blue hover:underline">
            Back to Agents
          </Link>
        </div>
      </div>
    )
  }

  const canAccess = !agent.isPremium || (user && user.subscriptionTier !== 'free')

  return (
    <div className="min-h-screen py-12 bg-light">
      <div className="container-custom">
        {/* Back Button */}
        <Link to="/agents" className="inline-flex items-center text-accent-blue hover:underline mb-6">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Agents
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Agent Info */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              {/* Agent Icon */}
              <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent-blue rounded-xl mb-4 flex items-center justify-center">
                <span className="text-4xl text-white font-bold">{agent.name.charAt(0)}</span>
              </div>

              {/* Agent Name */}
              <h1 className="text-3xl font-bold text-primary mb-2">{agent.name}</h1>

              {/* Premium Badge */}
              {agent.isPremium && (
                <div className="mb-4">
                  <Badge variant="premium">Premium Agent</Badge>
                </div>
              )}

              {/* Stats */}
              <div className="flex items-center gap-6 mb-4 text-sm text-gray-600">
                <span className="flex items-center">
                  <svg className="w-5 h-5 text-yellow-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  {(typeof agent?.rating === 'number' || !isNaN(Number(agent?.rating))) ? Number(agent.rating).toFixed(1) : '0.0'}
                </span>
                <span>{Number(agent?.usageCount ?? 0).toLocaleString()} uses</span>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {(agent.tags || []).map((tag, i) => (
                  <Badge key={i} variant="default">{renderText(tag)}</Badge>
                ))}
              </div>

              {/* Description */}
              <p className="text-gray-600 mb-6 break-words">{agent.description}</p>

              {/* Supported LLMs */}
              <div>
                <h3 className="font-semibold text-primary mb-2">Supported Providers</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  {(agent.supportedLLMs || []).map((llm, i) => (
                    <div key={i} className="flex items-center">
                      <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {String(renderText(llm)).charAt(0).toUpperCase() + String(renderText(llm)).slice(1)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Execution Interface */}
          <div className="lg:col-span-2">
            {!gradioUrl ? (
              <div className="card">
                <div className="text-center py-8">
                  <h2 className="text-2xl font-bold text-primary mb-4">Start Agent</h2>
                  <p className="text-gray-600 mb-6">
                    Click the button below to launch this agent's Gradio interface
                  </p>
                  
                  {executionError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                      <p className="text-red-700 text-sm">{executionError}</p>
                    </div>
                  )}

                  <Button
                    onClick={handleExecuteAgent}
                    disabled={executing}
                    variant="primary"
                    size="lg"
                    className="w-full md:w-auto"
                  >
                    {executing ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Starting Agent...
                      </span>
                    ) : (
                      <>
                        <svg className="w-5 h-5 mr-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Execute Agent
                      </>
                    )}
                  </Button>

                  <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                    <h3 className="font-semibold text-primary mb-2">How it works:</h3>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>✓ Click "Execute Agent" to start the Python agent</li>
                      <li>✓ The Gradio interface will load in an embedded window</li>
                      <li>✓ Interact with the agent using the interface</li>
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold text-primary">{agent.name}</h2>
                  <Button
                    onClick={() => setGradioUrl(null)}
                    variant="secondary"
                    size="sm"
                  >
                    Close Agent
                  </Button>
                </div>

                <div className="card p-0 overflow-hidden rounded-lg">
                  <iframe
                    src={gradioUrl}
                    width="100%"
                    height="800"
                    frameBorder="0"
                    allow="camera; microphone; clipboard-read; clipboard-write"
                    title={`${agent.name} Gradio Interface`}
                    className="block"
                  />
                </div>

                <p className="text-sm text-gray-500 text-center">
                  Powered by Gradio • Running on Python Server
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AgentDetail
