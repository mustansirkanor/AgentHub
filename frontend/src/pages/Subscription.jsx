import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PricingCard from '../components/subscription/PricingCard'
import { useAuth } from '../hooks/useAuth'

const Subscription = () => {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [selectedTier, setSelectedTier] = useState(null)

  const pricingPlans = [
    {
      tier: 'Free',
      key: 'free',
      price: 0,
      features: [
        '5 public AI agents',
        '50 requests per month',
        'Bring your own API keys',
        'Community support',
        'Basic analytics'
      ],
      isPopular: false
    },
    {
      tier: 'Premium',
      key: 'pro',
      price: 29,
      features: [
        'Access to ALL agents',
        'Unlimited requests',
        'Bring your own API keys',
        'Priority support',
        'Advanced analytics',
        'Upload custom agents',
        'API access'
      ],
      isPopular: true
    },
    {
      tier: 'Enterprise',
      key: 'enterprise',
      price: 99,
      features: [
        'Everything in Premium',
        'Dedicated support',
        'Custom agent development',
        'Team collaboration',
        'SLA guarantees',
        'Advanced security',
        'White-label options'
      ],
      isPopular: false
    }
  ]

  const handleSelectPlan = (tier) => {
    if (!isAuthenticated) {
      navigate('/register')
      return
    }

    // tier is the canonical key (free|pro|enterprise)
    if (tier === 'free') {
      alert('You are already on the free plan!')
      return
    }

    // Redirect to payment or show payment modal
    setSelectedTier(tier)
    // Implement Stripe/Razorpay checkout here
    const planObj = pricingPlans.find(p => p.key === tier)
    const planName = planObj?.tier || tier
    alert(`Redirecting to checkout for ${planName} plan...`)
  }

  return (
    <div className="min-h-screen py-20 bg-light">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Start for free, upgrade when you need more power. All plans include 
            bring-your-own API key functionality.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {pricingPlans.map((plan, i) => (
            <PricingCard
              key={i}
              tier={plan.tier}
              planKey={plan.key}
              price={plan.price}
              features={plan.features}
              isPopular={plan.isPopular}
              onSelect={handleSelectPlan}
              currentTier={user?.subscription?.plan || user?.subscriptionTier || 'free'}
            />
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-primary text-center mb-8">
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-6">
            <div className="card">
              <h3 className="font-semibold text-lg mb-2">Do I need to provide my own API keys?</h3>
              <p className="text-gray-600">
                Yes! We believe in transparency and cost control. You provide your own 
                API keys from providers like OpenAI, Anthropic, or Google, and pay them 
                directly for usage.
              </p>
            </div>

            <div className="card">
              <h3 className="font-semibold text-lg mb-2">Can I cancel anytime?</h3>
              <p className="text-gray-600">
                Absolutely! You can cancel your subscription at any time. You'll continue 
                to have access until the end of your billing period.
              </p>
            </div>

            <div className="card">
              <h3 className="font-semibold text-lg mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-600">
                We accept all major credit cards through Stripe, including Visa, 
                Mastercard, and American Express.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Subscription
