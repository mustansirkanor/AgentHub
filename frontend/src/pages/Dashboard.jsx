import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { userService } from '../services/userService'
import { agentService } from '../services/agentService'
import { externalNewsService } from '../services/externalNewsService'
import CounterAnimation from '../components/dashboard/CounterAnimation'
import BlogPostCard from '../components/dashboard/BlogPostCard'
import StatCard from '../components/dashboard/StatCard'
import NewsItem from '../components/dashboard/NewsItem'
import CategoryChart from '../components/dashboard/CategoryChart'
import Spinner from '../components/ui/Spinner'


const Dashboard = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)
  const [recentAgents, setRecentAgents] = useState([])
  const [visibleNews, setVisibleNews] = useState(5)
  const [platformStatsData, setPlatformStatsData] = useState(null)

  // Separate state for different content types
  const [newsItems, setNewsItems] = useState([])           // Agentic World News
  const [learningItems, setLearningItems] = useState([])   // Learning Resources
  const [blogPosts, setBlogPosts] = useState([])           // Trending Blog Posts
  const [successStories, setSuccessStories] = useState([]) // Success Stories
  const [whatsNew, setWhatsNew] = useState([])             // What's New section

  const [categoryDataState, setCategoryDataState] = useState([])
  const [topAgentsState, setTopAgentsState] = useState([])


  useEffect(() => {
    let isMounted = true // Cleanup flag to prevent state updates after unmount


    const fetchDashboardData = async () => {
      try {
        console.log('Current user:', user)

        const userId = user?.id || user?._id

        if (!userId) {
          console.warn('No user ID available')
          if (isMounted) {
            setStats({
              requestsThisMonth: 0,
              totalRequests: 0
            })
            setRecentAgents([])
            setLoading(false)
          }
          return
        }


        // Fetch all data in parallel with individual error handling
        const results = await Promise.allSettled([
          userService.getUsageStats(),
          agentService.getUserAgents(userId),
          userService.getDashboardStats(),
          userService.getCategoryData(),
          externalNewsService.getCombinedNewsFeed(20),
          externalNewsService.getMLLearningResources(),
          externalNewsService.getDevToArticles('webdev', 4),
          externalNewsService.getDevToArticles('ai', 6),
          externalNewsService.getHackerNewsStories(5)
        ])


        // Only update state if component is still mounted
        if (!isMounted) return


        // Process results with fallbacks for rejected promises
        const [
          statsResponse,
          agentsResponse,
          dashboardStatsRes,
          categoriesRes,
          externalNews,
          learningResources,
          devBlogPosts,
          aiStories,
          hnStories
        ] = results.map(result => 
          result.status === 'fulfilled' ? result.value : null
        )


        // Set user stats with fallback
        setStats(statsResponse?.stats || {
          requestsThisMonth: 0,
          totalRequests: 0
        })


        // Set recent agents with fallback
        setRecentAgents(agentsResponse?.agents?.slice(0, 3) || [])


        // Platform stats with fallback
        setPlatformStatsData(
          dashboardStatsRes?.stats?.platform || 
          dashboardStatsRes?.stats || 
          {
            totalUsers: 0,
            totalAgents: 0,
            publicAgents: 0,
            totalPosts: 0,
            userSatisfaction: 0,
            industries: 0
          }
        )


        // External content with fallbacks
        setNewsItems(externalNews || [])
        setLearningItems(learningResources || [])
        setBlogPosts(devBlogPosts || [])
        setSuccessStories(aiStories || [])
        setWhatsNew(hnStories || [])


        // Categories with fallback
        setCategoryDataState(categoriesRes?.categories || [])


        // Fetch top agents separately with error handling
        try {
          const allAgentsRes = await agentService.getAllAgents({ limit: 100 })
          if (isMounted) {
            const allAgents = allAgentsRes?.agents || []
            const sorted = allAgents
              .slice()
              .sort((a, b) => {
                const aExec = a?.usage?.totalExecutions || a.usageCount || 0
                const bExec = b?.usage?.totalExecutions || b.usageCount || 0
                return bExec - aExec
              })
            setTopAgentsState(sorted.slice(0, 6))
          }
        } catch (error) {
          console.warn('Failed loading top agents:', error)
          if (isMounted) {
            setTopAgentsState([])
          }
        }


      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)

        // Set default values on error if mounted
        if (isMounted) {
          setStats({
            requestsThisMonth: 0,
            totalRequests: 0
          })
          setRecentAgents([])
          setNewsItems([])
          setLearningItems([])
          setBlogPosts([])
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }


    fetchDashboardData()


    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false
    }
  }, [user])


  const loadMoreNews = () => {
    setVisibleNews(prev => Math.min(prev + 5, newsItems.length))
  }

  // Helper function to safely extract string from user/author object
  const getDisplayName = (value) => {
    if (!value) return 'Unknown'
    if (typeof value === 'string') return value
    if (typeof value === 'object') {
      return value.name || value.email || value.username || 'Unknown'
    }
    return 'Unknown'
  }


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }


  // Check subscription tier
  const subscriptionTier = user?.subscription?.plan || user?.subscriptionTier || 'free'
  const isFree = subscriptionTier === 'free'


  const usagePercentage = isFree
    ? ((stats?.requestsThisMonth || 0) / 50) * 100
    : 100


  return (
    <div className="min-h-screen bg-light">
      {/* Hero Section - Platform Impact Banner */}
      <section className="bg-gradient-to-br from-primary via-primary-dark to-accent-blue text-white py-12">
        <div className="container-custom">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              Welcome back, {user?.name?.split('@')[0] || 'User'}! 👋
            </h1>
            <p className="text-xl text-gray-200 mb-8">
              Join <CounterAnimation end={platformStatsData?.totalUsers || 0} suffix="+" /> developers building the future with AI agents
            </p>
          </div>


          {/* Live Platform Counters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-5 text-center">
              <div className="text-3xl font-bold mb-1">
                <CounterAnimation end={platformStatsData?.totalAgents || 0} />
              </div>
              <p className="text-gray-200 text-sm">Agents Created Globally</p>
            </div>

            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-5 text-center">
              <div className="text-3xl font-bold mb-1">
                <CounterAnimation end={platformStatsData?.publicAgents || 0} />
              </div>
              <p className="text-gray-200 text-sm">Public Agents</p>
              <div className="flex items-center justify-center mt-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></div>
                <span className="text-xs text-green-300">Live</span>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-5 text-center">
              <div className="text-3xl font-bold mb-1">
                <CounterAnimation end={platformStatsData?.totalPosts || 0} />
              </div>
              <p className="text-gray-200 text-sm">Published Posts</p>
            </div>
          </div>
        </div>
      </section>


      {/* User Stats Section */}
      <section className="py-10 container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 -mt-8">
          {/* User's Requests This Month */}
          <div className="card bg-white shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-600 text-sm">Your Requests</p>
              <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-primary mb-2">{stats?.requestsThisMonth || 0}</p>
            {isFree && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Limit: 50</span>
                  <span>{50 - (stats?.requestsThisMonth || 0)} left</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>


          {/* Subscription Status */}
          <div className="card bg-gradient-to-br from-primary to-accent-blue text-white shadow-xl">
            <p className="text-sm opacity-90 mb-1">Current Plan</p>
            <p className="text-3xl font-bold capitalize mb-2">{subscriptionTier}</p>
            {isFree && (
              <Link to="/subscription" className="text-xs underline hover:no-underline">
                Upgrade Now →
              </Link>
            )}
          </div>


          {/* Total Requests */}
          <div className="card bg-white shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-600 text-sm">Total Requests</p>
              <div className="w-10 h-10 bg-accent-blue bg-opacity-10 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-primary">{stats?.totalRequests || 0}</p>
          </div>


          {/* My Agents */}
          <div className="card bg-white shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <p className="text-gray-600 text-sm">My Agents</p>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-primary">{recentAgents?.length || 0}</p>
          </div>
        </div>
      </section>


      {/* Trending Blog Posts */}
      <section className="py-10 container-custom">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-primary mb-1">📚 Trending in AI Agents</h2>
            <p className="text-gray-600 text-sm">Latest insights from the community</p>
          </div>
          <a 
            href="https://dev.to/t/ai" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline font-medium text-sm"
          >
            View All →
          </a>
        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {blogPosts.length > 0 ? (
            blogPosts.map(post => (
              <a 
                key={post.id}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card group cursor-pointer hover:shadow-lg transition-shadow"
              >
                {post.image && (
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                    onError={(e) => {
                      e.target.style.display = 'none'
                    }}
                  />
                )}
                <h3 className="font-semibold text-primary text-sm mb-2 line-clamp-2 group-hover:text-primary">
                  {post.title}
                </h3>
                <p className="text-xs text-gray-600 mb-2 line-clamp-2">{post.description}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>by {getDisplayName(post.author)}</span>
                  <span>{post.readTime}</span>
                </div>
              </a>
            ))
          ) : (
            <div className="col-span-4 text-center py-8 text-gray-500">
              <p>Loading trending posts...</p>
            </div>
          )}
        </div>
      </section>


      {/* Platform Statistics Dashboard */}
      <section className="py-10 bg-white">
        <div className="container-custom">
          <h2 className="text-2xl font-bold text-primary mb-6">
            🌍 Global Agent Insights
          </h2>


          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Agents Deployed"
              value={`${Math.round(platformStatsData?.totalAgents || 0)}`}
              trend={{ positive: true, value: 23 }}
              icon={{
                bgColor: 'bg-primary bg-opacity-10',
                element: (
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                )
              }}
            />


            <StatCard
              title="Published Posts"
              value={`${Math.round(platformStatsData?.totalPosts || 0)}`}
              trend={{ positive: true, value: 18 }}
              icon={{
                bgColor: 'bg-accent-blue bg-opacity-10',
                element: (
                  <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                )
              }}
            />


            <StatCard
              title="User Satisfaction"
              value={`${platformStatsData?.userSatisfaction ?? 0}%`}
              icon={{
                bgColor: 'bg-yellow-100',
                element: (
                  <svg className="w-6 h-6 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                )
              }}
            />


            <StatCard
              title="Industries Served"
              value={`${platformStatsData?.industries ?? 0}+`}
              icon={{
                bgColor: 'bg-green-100',
                element: (
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                )
              }}
            />
          </div>
        </div>
      </section>


      {/* Success Stories & Agentic World News */}
      <section className="py-10 container-custom">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Success Stories */}
          <div>
            <h2 className="text-2xl font-bold text-primary mb-6">💡 Success Stories</h2>
            <div className="space-y-4">
              {successStories.length > 0 ? (
                successStories.slice(0, 3).map(post => (
                  <a
                    key={post.id}
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card block hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start gap-4 mb-3">
                      {post.image && (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-10 h-10 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none'
                          }}
                        />
                      )}
                      <div>
                        <h3 className="font-semibold text-primary text-sm">{post.title}</h3>
                        <p className="text-xs text-gray-700">
                          {post.tags?.slice(0, 2).map(tag => `#${tag}`).join(' ') || 'Community'}
                        </p>
                      </div>
                    </div>


                    <blockquote className="text-gray-700 text-sm italic mb-3 line-clamp-3">
                      "{post.description || ''}"
                    </blockquote>


                    <div className="flex items-center justify-between pt-3 border-t text-xs">
                      <div>
                        <p className="font-medium text-gray-900">{getDisplayName(post.author)}</p>
                        <p className="text-gray-700">
                          {new Date(post.publishedAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{post.reactions || 0} ❤️</p>
                      </div>
                    </div>
                  </a>
                ))
              ) : (
                <div className="card text-center py-8 text-gray-500">
                  <p>Loading success stories...</p>
                </div>
              )}
            </div>
          </div>


          {/* Agentic World News Feed */}
          <div>
            <h2 className="text-2xl font-bold text-primary mb-6">📰 Agentic World News</h2>
            <div className="card p-0 max-h-[600px] overflow-y-auto">
              {newsItems.length > 0 ? (
                <>
                  {newsItems.slice(0, visibleNews).map(news => (
                    <a 
                      key={news.id}
                      href={news.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-4 border-b hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex gap-3">
                        {news.image && (
                          <img 
                            src={news.image} 
                            alt={news.title}
                            className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                            onError={(e) => {
                              e.target.style.display = 'none'
                            }}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-primary mb-1 line-clamp-2">
                            {news.title}
                          </h4>
                          <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                            {news.description}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span className="bg-accent-blue bg-opacity-10 text-black px-2 py-0.5 rounded">
                              {news.source || news.category}
                            </span>
                            <span>{new Date(news.publishedAt).toLocaleDateString()}</span>
                            {news.score && <span>⬆️ {news.score}</span>}
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}


                  {visibleNews < newsItems.length && (
                    <button
                      onClick={loadMoreNews}
                      className="w-full py-3 text-primary hover:bg-gray-50 font-medium transition-colors text-sm"
                    >
                      Load More News ↓
                    </button>
                  )}
                </>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p>Loading latest news...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>


      {/* Category Insights & Top Agents */}
      <section className="py-10 bg-white">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Category Chart */}
            <CategoryChart data={categoryDataState} />


            {/* Community Highlights - Top Agents */}
            <div className="card">
              <h3 className="text-xl font-semibold text-primary mb-6">🏆 Top Agents This Week</h3>

              <div className="space-y-3">
                {topAgentsState.length > 0 ? (
                  topAgentsState.map((agent, index) => (
                    <div key={agent._id || agent.id} className="flex items-center gap-3 p-3 bg-light rounded-lg hover:bg-gray-200 transition-colors">
                      <div className="w-10 h-10 bg-primary text-white rounded-lg flex items-center justify-center font-bold text-sm">
                        #{index + 1}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="font-semibold text-gray-900 text-sm truncate">{agent.name}</h4>
                          <span className="text-xs text-gray-600 flex-shrink-0">{agent.isPremium ? 'Pro' : 'Free'}</span>
                        </div>
                        <p className="text-xs text-gray-600">by {getDisplayName(agent.creator)}</p>
                        <p className="text-xs text-primary">{(agent.usage?.totalExecutions || agent.usageCount || 0)} execs</p>
                      </div>

                      <Link to={`/agent/${agent._id || agent.id}`}>
                        <button className="bg-primary hover:bg-primary-dark text-white text-xs py-2 px-3 rounded-lg transition-colors">
                          Try
                        </button>
                      </Link>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Loading top agents...</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Platform Updates & Learning Resources */}
      <section className="py-10 container-custom">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* What's New */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-primary">🚀 What's New</h2>
              <a 
                href="https://news.ycombinator.com/newest" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium text-sm"
              >
                Full Updates →
              </a>
            </div>


            <div className="space-y-4">
              {whatsNew.length > 0 ? (
                whatsNew.slice(0, 5).map(post => (
                  <a
                    key={post.id}
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card border-l-4 border-accent-blue block hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-primary text-white px-2 py-0.5 rounded-full text-xs font-medium">
                        {new Date(post.publishedAt || Date.now()).toLocaleDateString()}
                      </span>
                      <span className="text-xs text-gray-500">{getDisplayName(post.author)}</span>
                      {post.score && (
                        <span className="text-xs text-primary">⬆️ {post.score}</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-primary mb-1 text-sm line-clamp-2">{post.title}</h3>
                    {post.comments > 0 && (
                      <p className="text-gray-600 text-xs">💬 {post.comments} comments</p>
                    )}
                  </a>
                ))
              ) : (
                <div className="card text-center py-8 text-gray-500">
                  <p>Loading updates...</p>
                </div>
              )}
            </div>
          </div>


          {/* Learning Resources Hub */}
          <div>
            <h2 className="text-2xl font-bold text-primary mb-6">📖 Learning Resources</h2>

            <div className="grid grid-cols-2 gap-4">
              {learningItems.length > 0 ? (
                learningItems.slice(0, 4).map(resource => (
                  <a 
                    key={resource.id}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card group cursor-pointer p-4"
                  >
                    <div className="relative overflow-hidden rounded-lg mb-3">
                      {resource.image ? (
                        <img 
                          src={resource.image}
                          alt={resource.title}
                          className="w-full h-24 object-cover transition-transform duration-300 group-hover:scale-105"
                          onError={(e) => {
                            e.target.parentElement.innerHTML = `
                              <div class="w-full h-24 bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center">
                                <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                              </div>
                            `
                          }}
                        />
                      ) : (
                        <div className="w-full h-24 bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center">
                          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                      )}
                    </div>

                    <h3 className="font-semibold text-primary text-sm mb-1 group-hover:text-primary transition-colors line-clamp-2">
                      {resource.title}
                    </h3>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500">{resource.readTime}</p>
                      {resource.reactions > 0 && (
                        <span className="text-xs text-primary">❤️ {resource.reactions}</span>
                      )}
                    </div>
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {resource.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className="text-xs text-primary bg-gray-100 px-2 py-0.5 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </a>
                ))
              ) : (
                <div className="col-span-2 text-center py-8 text-gray-500">
                  <p>Loading resources...</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>


      {/* Footer - Featured On */}
      <section className="py-8 bg-gray-900 text-white">
        <div className="container-custom text-center">
          <p className="text-gray-400 text-sm mb-4">As Featured On</p>
          <div className="flex justify-center items-center gap-6 flex-wrap text-sm">
            <span className="font-semibold text-gray-300">🚀 Product Hunt</span>
            <span className="font-semibold text-gray-300">📰 TechCrunch</span>
            <span className="font-semibold text-gray-300">💻 Hacker News</span>
            <span className="font-semibold text-gray-300">📱 VentureBeat</span>
          </div>
        </div>
      </section>
    </div>
  )
}


export default Dashboard