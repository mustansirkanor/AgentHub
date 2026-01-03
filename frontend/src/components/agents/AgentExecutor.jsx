import { useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Dropdown from '../ui/Dropdown'
import Spinner from '../ui/Spinner'
import { useAuth } from '../../hooks/useAuth'

const AgentExecutor = ({ agent }) => {
  const { user } = useAuth()
  const [prompt, setPrompt] = useState('')
  const [llmProvider, setLlmProvider] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [output, setOutput] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showGuidelines, setShowGuidelines] = useState(false)

  const llmProviders = [
    { value: 'openai', label: 'OpenAI (GPT-4)' },
    { value: 'anthropic', label: 'Anthropic (Claude)' },
    { value: 'google', label: 'Google (Gemini)' }
  ]

  const handleExecute = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setOutput(null)

    try {
      // Call Express backend API (not port 8000)
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:5000/api/agents/${agent._id}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt,
          llm_provider: llmProvider,
          api_key: apiKey
        })
      })

      const data = await response.json()

      if (data.success) {
        setOutput(data.data?.output || data.data || 'Execution completed')
      } else {
        setError(data.message || 'Failed to execute agent')
      }
    } catch (err) {
      console.error('Execution error:', err)
      setError('Failed to execute agent. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output)
    // Show toast notification
    alert('Copied to clipboard!')
  }

  return (
    <div className="space-y-6">
      {/* Execution Form */}
      <form onSubmit={handleExecute} className="space-y-6">
        {/* Prompt Guidelines Toggle */}
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-primary">Execute Agent</h3>
          <button
            type="button"
            onClick={() => setShowGuidelines(!showGuidelines)}
            className="text-primary hover:underline text-sm"
          >
            {showGuidelines ? 'Hide' : 'Show'} Guidelines
          </button>
        </div>

        {/* Guidelines Collapsible */}
        {showGuidelines && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 animate-slide-up">
            <h4 className="font-semibold text-primary mb-2">How to Use This Agent</h4>
            <div className="text-sm text-gray-700 space-y-2">
              <p><strong>Expected Input:</strong> {agent.promptGuidelines || 'Clear and specific instructions'}</p>
              <p><strong>Example Prompts:</strong></p>
              <ul className="list-disc list-inside ml-2">
                {(agent.examplePrompts || ['Example prompt 1', 'Example prompt 2']).map((example, i) => (
                  <li key={i}>{example}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Prompt Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Prompt <span className="text-red-500">*</span>
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt here..."
            required
            rows={6}
            className="w-full text-black px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
          />
          <p className="text-sm text-gray-500 mt-1">
            {prompt.length} characters
          </p>
        </div>

        {/* LLM Provider Selection */}
        <Dropdown
          label="Select LLM Provider"
          options={llmProviders}
          value={llmProvider}
          onChange={(e) => setLlmProvider(e.target.value)}
          required
        />

        {/* API Key Input */}
        <Input
          label="API Key"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter your API key"
          required
        />
        <p className="text-xs text-gray-500 -mt-2">
          Your API key is encrypted and never stored permanently
        </p>

        {/* Submit Button */}
        <Button 
          type="submit" 
          variant="primary" 
          size="lg"
          disabled={loading}
          className="w-full"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <Spinner size="sm" />
              <span className="ml-2">Executing...</span>
            </span>
          ) : (
            'Execute Agent'
          )}
        </Button>
      </form>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="font-semibold">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Output Display */}
      {output && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 animate-slide-up">
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-semibold text-primary text-lg">Output</h4>
            <Button 
              variant="secondary" 
              size="sm"
              onClick={copyToClipboard}
            >
              Copy to Clipboard
            </Button>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-wrap font-mono text-sm">
            {output}
          </div>
        </div>
      )}
    </div>
  )
}

export default AgentExecutor
