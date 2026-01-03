import { useNavigate } from 'react-router-dom'
import Card from '../ui/Card'
import Badge from '../ui/Badge'

const AgentCard = ({ agent, user }) => {
  const navigate = useNavigate()

  // Determine if this agent should be locked for the current user
  const userPlan = user?.subscription?.plan || user?.subscriptionTier || 'free'
  const isLocked = agent.isPremium && userPlan === 'free'

  const handleClick = () => {
    if (isLocked) {
      navigate('/subscription')
    } else {
      navigate(`/agent/${agent._id}`, { state: { agent } })
    }
  }

  return (
    <Card 
      onClick={handleClick}
      className="relative"
    >
      {/* Premium Badge */}
      {agent.isPremium && (
        <div className="absolute top-4 right-4">
          <Badge variant="premium">Premium</Badge>
        </div>
      )}

      {isLocked && (
        <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center rounded-lg">
          <div className="text-center">
            <div className="text-sm font-semibold text-gray-700 mb-2">Locked</div>
            <div className="text-xs text-gray-600">Upgrade to access</div>
          </div>
        </div>
      )}

      {/* Agent Icon/Image */}
      <div className="w-16 h-16 bg-gradient-to-br bg-white text-[#3F9AAF] rounded-lg mb-4 flex items-center justify-center">
        <span className="text-3xl">{agent && agent.name && typeof agent.name === 'string' ? agent.name.charAt(0) : ''}</span>
      </div>

      {/* Agent Name */}
      <h3 className="text-xl font-semibold text-primary mb-2">
        {agent.name}
      </h3>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {agent.description}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(agent.tags || []).slice(0, 3).map((tag, index) => (
          <Badge key={index} variant="default">
            {tag}
          </Badge>
        ))}
      </div>

      {/* Stats */}
      <div className="flex justify-between items-center text-sm text-gray-500 pt-4 border-t">
        <span className="flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          {(typeof agent.rating === 'number' || !isNaN(Number(agent.rating))) ? Number(agent.rating).toFixed(1) : '0.0'}
        </span>
        <span>{agent.usageCount ?? 0} uses</span>
      </div>
    </Card>
  )
}

export default AgentCard
