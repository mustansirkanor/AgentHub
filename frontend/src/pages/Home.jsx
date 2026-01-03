import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { useAuth } from '../hooks/useAuth'

const Home = () => {
  const { isAuthenticated } = useAuth()

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="bg-gradient-to-br bg-[#3F9AAE] text-white py-20 md:py-32">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6 animate-slide-up">
              <h1 className="text-5xl md:text-6xl font-pacifico leading-tight">
                Your AI Agent Marketplace
              </h1>
              <p className="text-xl text-gray-200">
                Discover, deploy, and monetize AI agents. Build intelligent workflows 
                with your own API keys and preferred LLM providers.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/agents">
                  <Button className='text-[#005463] bg-white hover:bg-[#005461] hover:text-white' size="lg">
                    Explore Agents
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/register">
                    <Button 
                      size="lg"
                      className="bg-white text-[#005463] hover:bg-[#005461] hover:text-white"
                    >
                      Get Started Free
                    </Button>
                  </Link>
                )}
              </div>
              
              {/* Stats */}
              <div className="flex gap-8 pt-8">
                <div>
                  <div className="text-3xl font-bold">500+</div>
                  <div className="text-gray-300">AI Agents</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">10K+</div>
                  <div className="text-gray-300">Users</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">50K+</div>
                  <div className="text-gray-300">Executions</div>
                </div>
              </div>
            </div>

            {/* Right Visual */}
            <div className="hidden md:block">
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-2xl p-8 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                  <div className="space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-32 bg-gradient-to-br from-primary to-accent-blue rounded-lg"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[#3F9AAE] mb-4">
              Why Choose AgentHub?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              The most flexible AI agent platform built for developers and businesses
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-gradient-to-br bg-white rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-[#3F9AAE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Bring Your Own Keys</h3>
              <p className="text-gray-600">
                Use your own API keys from OpenAI, Anthropic, Google, and more. 
                Full control over your costs and data.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-gradient-to-br bg-white rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-[#3F9AAE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Ready-to-Use Agents</h3>
              <p className="text-gray-600">
                Access hundreds of pre-built AI agents for content, data analysis, 
                automation, and more.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="card text-center">
              <div className="w-16 h-16 bg-gradient-to-br bg-white rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-[#3F9AAE]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-3">Monetize Your Agents</h3>
              <p className="text-gray-600">
                Build and upload your own AI agents. Set them as premium and 
                earn from every execution.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-[#3F9AAE]">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-white">
              Get started in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {/* Step 1 */}
            <div className="text-center bg-white border-gray-500 border-2 rounded-lg p-8">
              <div className="w-20 h-20 bg-[#3F9AAE] text-white rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-bold">
                1
              </div>
              <h3 className="text-xl text-[#3F9AAE] font-semibold mb-3">Choose an Agent</h3>
              <p className="text-gray-600">
                Browse our marketplace and select the AI agent that fits your needs
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center bg-white border-2 rounded-lg p-8 border-gray-500">
              <div className="w-20 h-20 bg-[#3F9AAE] text-white rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-bold">
                2
              </div>
              <h3 className="text-xl text-[#3F9AAE] font-semibold mb-3">Configure & Execute</h3>
                <p className="text-gray-600">
                Enter your API key, customize your prompt, and run the agent
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center bg-white border-gray-500 border-2 rounded-lg p-8">
              <div className="w-20 h-20 bg-[#3F9AAE] text-white rounded-full mx-auto mb-6 flex items-center justify-center text-3xl font-bold">
                3
              </div>
              <h3 className="text-xl text-[#3F9AAE] font-semibold mb-3">Get Results</h3>
              <p className="text-gray-600">
                Receive high-quality AI-generated outputs instantly
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r bg-gray-50 text-[#3F9AAE]">
        <div className="container-custom text-center">
          <h2 className="text-4xl font-bold mb-6 text-[#3F9AAE]">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of developers and businesses using AgentHub to power 
            their AI workflows
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/agents">
              <Button 
                variant="secondary" 
                size="lg"
                className="bg-white text-[#005461] border-[#005461] hover:bg-[#005461] hover:text-white"
              >
                Explore Agents
              </Button>
            </Link>
            {!isAuthenticated && (
              <Link to="/register">
                <Button 
                  variant="outline" 
                  size="lg"
                className="bg-white text-[#005461] border-[#005461] hover:bg-[#005461] hover:text-white"

                >
                  Sign Up Free
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
