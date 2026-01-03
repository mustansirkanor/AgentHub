import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { userService } from '../services/userService'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

const Settings = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('api-keys')
  const [loading, setLoading] = useState(false)
  const [apiKeys, setApiKeys] = useState({
    openai: '',
    anthropic: '',
    google: ''
  })
  const [showKeys, setShowKeys] = useState({
    openai: false,
    anthropic: false,
    google: false
  })

  useEffect(() => {
    fetchUserProfile()
  }, [])

  const fetchUserProfile = async () => {
    try {
      const response = await userService.getUserProfile()
      if (response.user.apiKeys) {
        setApiKeys(response.user.apiKeys)
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    }
  }

  const handleApiKeyChange = (provider, value) => {
    setApiKeys(prev => ({
      ...prev,
      [provider]: value
    }))
  }

  const toggleShowKey = (provider) => {
    setShowKeys(prev => ({
      ...prev,
      [provider]: !prev[provider]
    }))
  }

  const handleSaveApiKeys = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await userService.saveApiKeys(apiKeys)
      alert('API keys saved successfully!')
    } catch (error) {
      alert('Failed to save API keys: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const maskApiKey = (key) => {
    if (!key || key.length < 8) return key
    return key.substring(0, 7) + '*'.repeat(key.length - 7)
  }

  return (
    <div className="min-h-screen py-12 bg-light">
      <div className="container-custom max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Settings</h1>
          <p className="text-gray-600">Manage your account preferences and API keys</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-0">
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('api-keys')}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'api-keys'
                      ? 'bg-primary text-white'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                    API Keys
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('account')}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'account'
                      ? 'bg-primary text-white'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Account
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('subscription')}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'subscription'
                      ? 'bg-primary text-white'
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Subscription
                  </div>
                </button>
              </nav>
            </Card>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            {/* API Keys Tab */}
            {activeTab === 'api-keys' && (
              <Card>
                <h2 className="text-2xl font-semibold text-primary mb-4">API Keys</h2>
                <p className="text-gray-600 mb-6">
                  Store your API keys securely. They are encrypted before being saved.
                </p>

                <form onSubmit={handleSaveApiKeys} className="space-y-6">
                  {/* OpenAI */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      OpenAI API Key
                    </label>
                    <div className="flex gap-2">
                      <input
                        type={showKeys.openai ? 'text' : 'password'}
                        value={apiKeys.openai}
                        onChange={(e) => handleApiKeyChange('openai', e.target.value)}
                        placeholder="sk-..."
                        className="flex-1 text-black px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowKey('openai')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        {showKeys.openai ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Get your API key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-accent-blue hover:underline">OpenAI Platform</a>
                    </p>
                  </div>

                  {/* Anthropic */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Anthropic API Key
                    </label>
                    <div className="flex gap-2">
                      <input
                        type={showKeys.anthropic ? 'text' : 'password'}
                        value={apiKeys.anthropic}
                        onChange={(e) => handleApiKeyChange('anthropic', e.target.value)}
                        placeholder="sk-ant-..."
                        className="flex-1 text-black px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowKey('anthropic')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        {showKeys.anthropic ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Get your API key from <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="text-accent-blue hover:underline">Anthropic Console</a>
                    </p>
                  </div>

                  {/* Google */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Google AI API Key
                    </label>
                    <div className="flex gap-2">
                      <input
                        type={showKeys.google ? 'text' : 'password'}
                        value={apiKeys.google}
                        onChange={(e) => handleApiKeyChange('google', e.target.value)}
                        placeholder="AIza..."
                        className="flex-1 px-4 text-black py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowKey('google')}
                        className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                      >
                        {showKeys.google ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Get your API key from <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-accent-blue hover:underline">Google AI Studio</a>
                    </p>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex">
                      <svg className="w-5 h-5 text-yellow-600 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <div>
                        <p className="font-semibold text-yellow-800">Security Note</p>
                        <p className="text-sm text-yellow-700 mt-1">
                          Your API keys are encrypted using AES-256 encryption before being stored. 
                          We never use your keys for any purpose other than executing your requested agents.
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Saving...' : 'Save API Keys'}
                  </Button>
                </form>
              </Card>
            )}

            {/* Account Tab */}
            {activeTab === 'account' && (
              <Card>
                <h2 className="text-2xl font-semibold text-primary mb-4">Account Information</h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={user.email}
                      disabled
                      className="w-full text-black px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Member Since</label>
                    <input
                      type="text"
                      value={new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                      disabled
                      className="w-full px-4 text-black py-2.5 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>

                  <div className="pt-6 border-t">
                    <h3 className="font-semibold text-red-600 mb-3">Danger Zone</h3>
                    <Button variant="danger" onClick={() => alert('Account deletion feature coming soon')}>
                      Delete Account
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Subscription Tab */}
            {activeTab === 'subscription' && (
              <Card>
                <h2 className="text-2xl font-semibold text-primary mb-4">Subscription</h2>
                
                <div className="bg-gradient-to-r from-primary to-accent-blue text-white rounded-lg p-6 mb-6">
                  <p className="text-sm opacity-90 mb-2">Current Plan</p>
                  <h3 className="text-3xl font-bold capitalize mb-4">{user.subscriptionTier}</h3>
                  {user.subscriptionTier === 'free' && (
                    <p className="text-sm">Upgrade to unlock all features and unlimited agent access</p>
                  )}
                </div>

                <div className="space-y-4">
                  {user.subscriptionTier === 'free' ? (
                    <>
                      <p className="text-gray-600">
                        You're currently on the free plan. Upgrade to access premium agents and remove usage limits.
                      </p>
                      <Button
                        variant="primary"
                        onClick={() => window.location.href = '/subscription'}
                      >
                        View Pricing Plans
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-600">
                        You have full access to all platform features.
                      </p>
                      <Button
                        variant="secondary"
                        onClick={() => alert('Manage subscription feature coming soon')}
                      >
                        Manage Subscription
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
