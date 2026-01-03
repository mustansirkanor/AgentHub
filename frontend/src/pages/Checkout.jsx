import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { subscriptionService } from '../services/subscriptionService'
import Button from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'

const Checkout = () => {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    email: user?.email || '',
    saveCard: false
  })

  useEffect(() => {
    // Get selected plan from navigation state
    const plan = location.state?.plan
    if (!plan) {
      navigate('/subscription')
      return
    }
    
    // Ensure plan has all required fields with defaults
    const normalizedPlan = {
      name: plan.name || 'Premium Plan',
      price: plan.price || 0,
      billing: plan.billing || 'month',
      description: plan.description || '',
      features: plan.features || []
    }

    // canonical key (free|pro|enterprise) if provided, otherwise derive from display name
    normalizedPlan.key = plan.key ?? (plan.name || '').toString().toLowerCase()
    
    setSelectedPlan(normalizedPlan)
  }, [location, navigate])

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\s/g, '')
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned
    return formatted.slice(0, 19) // 16 digits + 3 spaces
  }

  const formatExpiryDate = (value) => {
    const cleaned = value.replace(/\D/g, '')
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`
    }
    return cleaned
  }

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value)
    setFormData(prev => ({ ...prev, cardNumber: formatted }))
  }

  const handleExpiryChange = (e) => {
    const formatted = formatExpiryDate(e.target.value)
    setFormData(prev => ({ ...prev, expiryDate: formatted }))
  }

  const handleCVVChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 3)
    setFormData(prev => ({ ...prev, cvv: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000))

      // In real implementation, integrate with Stripe, PayPal, etc.
      // Call backend to persist subscription
      try {

        // Prefer canonical key coming from the plan state; fallback to name mapping
        let planKey = selectedPlan?.key
        if (!planKey) {
          const nm = (selectedPlan?.name || '').toString().toLowerCase()
          if (nm.includes('free')) planKey = 'free'
          else if (nm.includes('enterprise')) planKey = 'enterprise'
          else planKey = 'pro'
        }

        // Normalize billing cycle
        let billing = (selectedPlan?.billing || 'monthly').toString().toLowerCase()
        if (billing === 'month') billing = 'monthly'
        if (billing === 'year') billing = 'annual'

        const payload = { plan: planKey, billingCycle: billing }
        const res = await subscriptionService.checkout(payload)
        console.log('Checkout response:', res)
        // Refresh user in context so UI updates
        if (res && res.user) {
          // Use AuthContext refreshUser if available
          if (typeof refreshUser === 'function') {
            await refreshUser()
          }
        }

        alert(`Payment successful! Welcome to ${selectedPlan?.name} plan!`)
        navigate('/dashboard')
      } catch (err) {
        console.error('Error persisting subscription:', err)
        const msg = err?.message || String(err)
        alert(`Payment succeeded but we could not update your subscription: ${msg}`)
      }
    } catch (error) {
      alert('Payment failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!selectedPlan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-light via-white to-blue-50 py-12">
      <div className="container-custom max-w-6xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-primary mb-3">Complete Your Order</h1>
          <p className="text-gray-600">All transactions are secure and encrypted.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Payment Section */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8">
              {/* Payment Method Selection */}
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-primary mb-4">Payment</h2>
                
                <div className="space-y-3">
                  {/* Credit Card Option */}
                  <div
                    onClick={() => setPaymentMethod('card')}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      paymentMethod === 'card'
                        ? 'border-primary bg-primary bg-opacity-5'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <input
                          type="radio"
                          checked={paymentMethod === 'card'}
                          onChange={() => setPaymentMethod('card')}
                          className="w-5 h-5 text-primary"
                        />
                        <span className="ml-3 font-medium text-gray-900">Credit card</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-gray-600 px-2 py-1 rounded">VISA</span>
                        <span className="text-xs bg-gray-600 px-2 py-1 rounded">MC</span>
                        <span className="text-xs bg-gray-600 px-2 py-1 rounded">AMEX</span>
                        <span className="text-sm text-gray-600">more...</span>
                      </div>
                    </div>
                  </div>

                  {/* PayPal Option */}
                  <div
                    onClick={() => setPaymentMethod('paypal')}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      paymentMethod === 'paypal'
                        ? 'border-primary bg-primary bg-opacity-5'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        checked={paymentMethod === 'paypal'}
                        onChange={() => setPaymentMethod('paypal')}
                        className="w-5 h-5 text-primary"
                      />
                      <span className="ml-3 font-medium text-gray-900">PayPal</span>
                    </div>
                  </div>

                  {/* Crypto Option */}
                  <div
                    onClick={() => setPaymentMethod('crypto')}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      paymentMethod === 'crypto'
                        ? 'border-primary bg-primary bg-opacity-5'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <input
                          type="radio"
                          checked={paymentMethod === 'crypto'}
                          onChange={() => setPaymentMethod('crypto')}
                          className="w-5 h-5 text-primary"
                        />
                        <span className="ml-3 font-medium text-gray-900">Cryptocurrency</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl text-gray-600">₿</span>
                        <span className="text-xl text-gray-600">Ξ</span>
                        <span className="text-xl text-gray-600">₮</span>
                        <span className="text-sm text-gray-600">more...</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Payment Form */}
              {paymentMethod === 'card' && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="1234 5678 9012 3456"
                      required
                      className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      required
                      className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        required
                        className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleCVVChange}
                        placeholder="123"
                        required
                        className="w-full px-4 py-3 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="saveCard"
                      name="saveCard"
                      checked={formData.saveCard}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                    />
                    <label htmlFor="saveCard" className="ml-2 text-sm text-gray-700">
                      Save card for future purchases
                    </label>
                  </div>
                </div>
              )}

              {/* PayPal Redirect Message */}
              {paymentMethod === 'paypal' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center animate-fade-in">
                  <div className="text-4xl mb-4">💳</div>
                  <p className="text-gray-700 mb-2 font-medium">
                    PayPal Payment
                  </p>
                  <p className="text-sm text-gray-600">
                    After clicking "Complete Order", you will be redirected to PayPal to complete your purchase securely.
                  </p>
                </div>
              )}

              {/* Crypto Redirect Message */}
              {paymentMethod === 'crypto' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center animate-fade-in">
                  <div className="text-4xl mb-4">🔐</div>
                  <p className="text-gray-700 mb-2 font-medium">
                    Cryptocurrency Payment
                  </p>
                  <p className="text-sm text-gray-600">
                    After clicking "Complete Order", you will be redirected to Coinbase Commerce to complete your purchase securely.
                  </p>
                  <p className="text-xs text-gray-500 mt-3">
                    Supported: Bitcoin, Ethereum, USDT, and more
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <div className="mt-8">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                  className="w-full py-4 text-lg"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-5 h-5 mr-2 inline-block" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      Complete Order
                      <svg className="w-5 h-5 ml-2 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </Button>
              </div>

              {/* Security Notice */}
              <div className="mt-6 flex items-center justify-center text-sm text-gray-500">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure SSL Checkout - Your information is protected
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-24">
              <h2 className="text-xl font-semibold text-primary mb-6">Order Summary</h2>

              {/* Plan Details */}
              <div className="mb-6">
                <div className="bg-gradient-to-br from-primary to-accent-blue text-white rounded-lg p-4 mb-4">
                  <h3 className="text-lg font-bold mb-1">{selectedPlan.name}</h3>
                  {selectedPlan.description && (
                    <p className="text-sm opacity-90">{selectedPlan.description}</p>
                  )}
                </div>

                {/* Features */}
                {selectedPlan.features && selectedPlan.features.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {selectedPlan.features.map((feature, index) => (
                      <div key={index} className="flex items-start text-sm">
                        <svg className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-gray-700">{feature}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pricing Breakdown */}
              <div className="border-t pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${selectedPlan.price}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (0%)</span>
                  <span className="font-medium">$0.00</span>
                </div>

                <div className="border-t pt-3 flex justify-between">
                  <span className="font-semibold text-gray-900">Total</span>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">
                      ${selectedPlan.price}
                    </p>
                    <p className="text-xs text-gray-500">per {selectedPlan.billing}</p>
                  </div>
                </div>
              </div>

              {/* Money Back Guarantee */}
              <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-green-600 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <div>
                    <p className="font-semibold text-green-800 text-sm">30-Day Money-Back Guarantee</p>
                    <p className="text-xs text-green-700 mt-1">
                      Not satisfied? Get a full refund within 30 days.
                    </p>
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 pt-6 border-t">
                <p className="text-xs text-gray-500 text-center mb-3">Trusted by 10,000+ users</p>
                <div className="flex justify-center items-center gap-4 opacity-60">
                  <span className="text-xs font-semibold">🔒 SSL Secure</span>
                  <span className="text-xs font-semibold">✓ PCI Compliant</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animation */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}

export default Checkout
