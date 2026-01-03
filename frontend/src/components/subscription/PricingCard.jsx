import Button from '../ui/Button'
import { Link } from 'react-router-dom'
const PricingCard = ({ tier, price, features, isPopular, onSelect, currentTier, planKey }) => {
  // currentTier is the canonical key from user (free|pro|enterprise)
  // planKey should be provided by parent to identify this card
  const isCurrentTier = currentTier === (planKey || tier.toLowerCase())

  return (
    <div className={`card relative ${isPopular ? 'ring-2 ring-primary scale-105' : ''}`}>
      {isPopular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-primary to-accent-blue text-white px-4 py-1 rounded-full text-sm font-semibold">
            Most Popular
          </span>
        </div>
      )}

      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-primary mb-2">{tier}</h3>
        <div className="text-4xl font-bold text-gray-900 mb-2">
          {price === 0 ? 'Free' : `$${price}`}
          {price > 0 && <span className="text-lg text-gray-500">/month</span>}
        </div>
      </div>

      <ul className="space-y-3 mb-8">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start">
            <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>

      
      {/* Link to checkout; parent should pass planKey and relevant metadata via state */}
      <Link
        to="/checkout"
        state={{ plan: { key: planKey || tier.toLowerCase(), name: tier, price, billing: 'month', description: '', features } }}
      >
        <Button
          variant="secondary"
          size="lg"
          onClick={() => onSelect(planKey || tier.toLowerCase())}
          disabled={isCurrentTier}
          className="w-full"
        >
          {isCurrentTier ? 'Current Plan' : `Choose ${tier}`}
        </Button>
      </Link>

    </div>
  )
}

export default PricingCard
