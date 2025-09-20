import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  CreditCard, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  X,
  Globe,
  Smartphone
} from 'lucide-react'
import { paymentsAPI } from '../services/api'
import toast from 'react-hot-toast'

const PaystackPayment = ({ 
  isOpen, 
  onClose, 
  amount, 
  businessIdeaId, 
  businessIdeaTitle, 
  onSuccess 
}) => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [isComplete, setIsComplete] = useState(false)
  const [email, setEmail] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [reference, setReference] = useState('')

  useEffect(() => {
    if (isOpen) {
      // Reset state when modal opens
      setIsComplete(false)
      setEmail('')
      setReference('')
    }
  }, [isOpen])

  const handleInitializePayment = async () => {
    if (!email) {
      toast.error('Please enter your email address')
      return
    }

    setIsProcessing(true)
    try {
      const response = await paymentsAPI.initializePaystack({
        amount: amount,
        business_idea_id: businessIdeaId,
        email: email
      })

      if (response.data.success) {
        setReference(response.data.data.reference)
        // Redirect to Paystack payment page
        window.open(response.data.data.authorization_url, '_blank')
        
        // Start polling for payment completion
        startPaymentPolling(response.data.data.reference)
      } else {
        toast.error(response.data.message || 'Failed to initialize payment')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment initialization failed')
    } finally {
      setIsProcessing(false)
    }
  }

  const startPaymentPolling = (ref) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await paymentsAPI.verifyPaystack({ reference: ref })
        
        if (response.data.success) {
          clearInterval(pollInterval)
          setIsComplete(true)
          onSuccess?.(response.data.data.transaction)
          toast.success('Payment successful!')
        }
      } catch (error) {
        // Continue polling if verification fails
        console.log('Payment verification in progress...')
      }
    }, 3000) // Poll every 3 seconds

    // Stop polling after 5 minutes
    setTimeout(() => {
      clearInterval(pollInterval)
    }, 300000)
  }

  const handleVerifyPayment = async () => {
    if (!reference) {
      toast.error('No payment reference found')
      return
    }

    setIsProcessing(true)
    try {
      const response = await paymentsAPI.verifyPaystack({ reference })
      
      if (response.data.success) {
        setIsComplete(true)
        onSuccess?.(response.data.data.transaction)
        toast.success('Payment verified successfully!')
      } else {
        toast.error(response.data.message || 'Payment verification failed')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment verification failed')
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  if (isComplete) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-screen items-center justify-center p-4">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6"
          >
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h3>
              <p className="text-gray-600 mb-6">
                Your investment of ₦{amount.toLocaleString()} has been processed successfully.
              </p>
              <button
                onClick={onSuccess}
                className="btn btn-primary btn-md"
              >
                Continue
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Pay with Paystack</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Investment Details */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Investment Details</h3>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Investing in:</span>
                <span className="font-medium">{businessIdeaTitle}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-gray-600">Amount:</span>
                <span className="text-xl font-bold text-primary-600">₦{amount.toLocaleString()}</span>
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label className="label">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input mt-1"
                placeholder="Enter your email address"
                required
              />
            </div>

            {/* Payment Method Selection */}
            <div>
              <label className="label">Payment Method</label>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 border rounded-lg flex items-center justify-center ${
                    paymentMethod === 'card' 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <CreditCard className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium">Card</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setPaymentMethod('mobile')}
                  className={`p-3 border rounded-lg flex items-center justify-center ${
                    paymentMethod === 'mobile' 
                      ? 'border-primary-500 bg-primary-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <Smartphone className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium">Mobile</span>
                </button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="flex items-center text-sm text-gray-500">
              <Lock className="h-4 w-4 mr-2" />
              <span>Your payment information is secure and encrypted by Paystack</span>
            </div>

            {/* Payment Buttons */}
            <div className="space-y-3">
              {!reference ? (
                <button
                  onClick={handleInitializePayment}
                  disabled={isProcessing || !email}
                  className="btn btn-primary btn-lg w-full"
                >
                  {isProcessing ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <Globe className="h-4 w-4 mr-2" />
                      Pay ₦{amount.toLocaleString()}
                    </>
                  )}
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800">
                      Payment page opened in new tab. Complete your payment there, then click verify below.
                    </p>
                  </div>
                  
                  <button
                    onClick={handleVerifyPayment}
                    disabled={isProcessing}
                    className="btn btn-primary btn-lg w-full"
                  >
                    {isProcessing ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Verify Payment
                      </>
                    )}
                  </button>
                </div>
              )}
              
              <button
                onClick={onClose}
                className="btn btn-outline btn-md w-full"
              >
                Cancel
              </button>
            </div>

            {/* Paystack Features */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">Paystack Features:</h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• Accepts all major Nigerian cards</li>
                <li>• Bank transfer support</li>
                <li>• Mobile money integration</li>
                <li>• Secure PCI DSS compliant</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default PaystackPayment
