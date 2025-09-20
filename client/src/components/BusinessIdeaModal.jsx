import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Heart, 
  Eye, 
  DollarSign, 
  Star, 
  MapPin, 
  Calendar,
  User,
  Share2,
  MessageCircle,
  TrendingUp,
  Users
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { businessIdeasAPI } from '../services/api'
import PaymentMethodSelector from './PaymentMethodSelector'
import StripePayment from './StripePayment'
import PaystackPayment from './PaystackPayment'
import toast from 'react-hot-toast'

const BusinessIdeaModal = ({ idea, isOpen, onClose, onUpdate }) => {
  const { user } = useAuth()
  const [isLiked, setIsLiked] = useState(false)
  const [isInvesting, setIsInvesting] = useState(false)
  const [showInvestmentForm, setShowInvestmentForm] = useState(false)
  const [investmentAmount, setInvestmentAmount] = useState('')
  const [investmentMessage, setInvestmentMessage] = useState('')
  const [showPaymentSelector, setShowPaymentSelector] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('')
  const [showStripePayment, setShowStripePayment] = useState(false)
  const [showPaystackPayment, setShowPaystackPayment] = useState(false)

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!idea) return null

  const fundingReceived = Number(idea.funding_received) || 0
  const fundingGoal = Number(idea.funding_goal) || 1
  const fundingPercentage = (fundingReceived / fundingGoal) * 100

  const handleLike = async () => {
    try {
      const result = await businessIdeasAPI.likeIdea(idea.id)
      if (result.data.success) {
        setIsLiked(!isLiked)
        onUpdate?.()
        toast.success(isLiked ? 'Idea unliked' : 'Idea liked!')
      }
    } catch (error) {
      toast.error('Failed to like idea')
    }
  }

  const handleInvest = async () => {
    if (!investmentAmount || parseFloat(investmentAmount) < 1) {
      toast.error('Please enter a valid investment amount')
      return
    }

    setShowInvestmentForm(false)
    setShowPaymentSelector(true)
  }

  const handlePaymentMethodSelect = (method) => {
    setSelectedPaymentMethod(method)
    setShowPaymentSelector(false)
    
    if (method === 'stripe') {
      setShowStripePayment(true)
    } else if (method === 'paystack') {
      setShowPaystackPayment(true)
    }
  }

  const handlePaymentSuccess = (transaction) => {
    setShowStripePayment(false)
    setShowPaystackPayment(false)
    setShowInvestmentForm(false)
    setInvestmentAmount('')
    onUpdate?.()
    toast.success('Investment successful!')
  }

  const handlePaymentCancel = () => {
    setShowStripePayment(false)
    setShowPaystackPayment(false)
    setShowPaymentSelector(false)
    setShowInvestmentForm(true)
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: idea.title,
        text: idea.description,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard!')
    }
  }

  

  const baseModalVisible = isOpen && !showPaymentSelector && !showStripePayment && !showPaystackPayment

  return (
    <AnimatePresence>
      {baseModalVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 overflow-y-auto"
        >
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    idea?.category === 'technology' ? 'bg-blue-100 text-blue-800' :
                    idea?.category === 'healthcare' ? 'bg-red-100 text-red-800' :
                    idea?.category === 'e-commerce' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {idea?.category ? (idea.category.charAt(0).toUpperCase() + idea.category.slice(1).replace('_', ' ')) : 'General'}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    idea.status === 'approved' ? 'bg-green-100 text-green-800' :
                    idea.status === 'funding' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {idea?.status ? (idea.status.charAt(0).toUpperCase() + idea.status.slice(1)) : 'Pending'}
                  </span>
                </div>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Title and Author */}
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{idea.title}</h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      {idea.first_name} {idea.last_name}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {idea?.created_at ? new Date(idea.created_at).toLocaleDateString() : ''}
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {idea.location}
                    </div>
                  </div>
                </div>

                {/* Images */}
                {idea.images && idea.images.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {idea.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`${idea.title} ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                )}

                {/* Description */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700 leading-relaxed">{idea.description}</p>
                </div>

                {/* Business Details */}
                {(idea.problem_statement || idea.solution || idea.target_market || idea.business_model) && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Business Details</h3>
                    
                    {idea.problem_statement && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Problem Statement</h4>
                        <p className="text-gray-700">{idea.problem_statement}</p>
                      </div>
                    )}
                    
                    {idea.solution && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Solution</h4>
                        <p className="text-gray-700">{idea.solution}</p>
                      </div>
                    )}
                    
                    {idea.target_market && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Target Market</h4>
                        <p className="text-gray-700">{idea.target_market}</p>
                      </div>
                    )}
                    
                    {idea.business_model && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">Business Model</h4>
                        <p className="text-gray-700">{idea.business_model}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Funding Progress */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Funding Progress</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Raised</span>
                      <span className="font-medium">
                        ${fundingReceived.toLocaleString()} / ${fundingGoal.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-primary-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(fundingPercentage, 100)}%` }}
                      />
                    </div>
                    
                    <div className="text-right text-sm text-gray-500">
                      {Math.round(fundingPercentage)}% funded
                    </div>
                  </div>
                </div>

                {/* Tags */}
                {idea.tags && idea.tags.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {idea.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center text-gray-400 mb-1">
                      <Eye className="h-5 w-5" />
                    </div>
                    <div className="text-2xl font-semibold text-gray-900">{Number(idea.views || 0).toLocaleString()}</div>
                    <div className="text-sm text-gray-500">Views</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center text-gray-400 mb-1">
                      <Heart className="h-5 w-5" />
                    </div>
                    <div className="text-2xl font-semibold text-gray-900">{Number(idea.likes || 0).toLocaleString()}</div>
                    <div className="text-sm text-gray-500">Likes</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center text-gray-400 mb-1">
                      <Star className="h-5 w-5" />
                    </div>
                    <div className="text-2xl font-semibold text-gray-900">{Number(idea.rating || 0).toLocaleString()}</div>
                    <div className="text-sm text-gray-500">Rating</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center text-gray-400 mb-1">
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="text-2xl font-semibold text-gray-900">{Number(idea.rating_count || 0).toLocaleString()}</div>
                    <div className="text-sm text-gray-500">Reviews</div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={handleLike}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                        isLiked 
                          ? 'bg-red-100 text-red-600' 
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                      <span>{isLiked ? 'Liked' : 'Like'}</span>
                    </button>
                    
                    <button
                      onClick={handleShare}
                      className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <Share2 className="h-4 w-4" />
                      <span>Share</span>
                    </button>
                  </div>

                  {user?.role === 'investor' && idea.status === 'approved' && (
                    <div className="flex items-center space-x-3">
                      {!showInvestmentForm ? (
                        <button
                          onClick={() => setShowInvestmentForm(true)}
                          className="btn btn-primary btn-md"
                        >
                          <DollarSign className="h-4 w-4 mr-2" />
                          Invest
                        </button>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <input
                            type="number"
                            value={investmentAmount}
                            onChange={(e) => setInvestmentAmount(e.target.value)}
                            placeholder="Amount"
                            className="input w-32"
                            min="1"
                          />
                          <button
                            onClick={handleInvest}
                            disabled={isInvesting}
                            className="btn btn-primary btn-md"
                          >
                            {isInvesting ? 'Processing...' : 'Invest'}
                          </button>
                          <button
                            onClick={onClose}
                            className="btn btn-outline btn-md"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Always-available Close button */}
                  <button
                    onClick={onClose}
                    className="btn btn-outline btn-md ml-auto"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* Payment Method Selector */}
      <PaymentMethodSelector
        isOpen={showPaymentSelector}
        onClose={handlePaymentCancel}
        amount={parseFloat(investmentAmount)}
        businessIdeaId={idea.id}
        businessIdeaTitle={idea.title}
        onSuccess={handlePaymentMethodSelect}
      />

      {/* Stripe Payment Modal */}
      {showStripePayment && (
        <StripePayment
          isOpen={showStripePayment}
          onClose={handlePaymentCancel}
          amount={parseFloat(investmentAmount)}
          businessIdeaId={idea.id}
          businessIdeaTitle={idea.title}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {/* Paystack Payment Modal */}
      {showPaystackPayment && (
        <PaystackPayment
          isOpen={showPaystackPayment}
          onClose={handlePaymentCancel}
          amount={parseFloat(investmentAmount)}
          businessIdeaId={idea.id}
          businessIdeaTitle={idea.title}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </AnimatePresence>
  )
}

export default BusinessIdeaModal
