import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { motion } from 'framer-motion'
import { 
  CreditCard, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  X
} from 'lucide-react'
import { paymentsAPI } from '../services/api'
import toast from 'react-hot-toast'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)

const PaymentForm = ({ 
  amount, 
  businessIdeaId, 
  businessIdeaTitle, 
  onSuccess, 
  onCancel 
}) => {
  const stripe = useStripe()
  const elements = useElements()
  const [isProcessing, setIsProcessing] = useState(false)
  const [isComplete, setIsComplete] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setIsProcessing(true)

    try {
      // Create payment intent
      const response = await paymentsAPI.createPaymentIntent({
        amount: amount,
        business_idea_id: businessIdeaId
      })

      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      const { clientSecret } = response.data.data

      // Confirm payment
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: 'Business Startup Hub User'
          }
        }
      })

      if (error) {
        throw new Error(error.message)
      }

      if (paymentIntent.status === 'succeeded') {
        // Confirm payment on our backend
        const confirmResponse = await paymentsAPI.confirmPayment({
          paymentIntentId: paymentIntent.id
        })

        if (confirmResponse.data.success) {
          setIsComplete(true)
          onSuccess?.(confirmResponse.data.data.transaction)
          toast.success('Investment successful!')
        } else {
          throw new Error(confirmResponse.data.message)
        }
      }
    } catch (error) {
      toast.error(error.message || 'Payment failed')
    } finally {
      setIsProcessing(false)
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
      },
      invalid: {
        color: '#9e2146',
      },
    },
  }

  if (isComplete) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8"
      >
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Payment Successful!</h3>
        <p className="text-gray-600 mb-6">
          Your investment of ${amount} has been processed successfully.
        </p>
        <button
          onClick={onSuccess}
          className="btn btn-primary btn-md"
        >
          Continue
        </button>
      </motion.div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Investment Details</h3>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Investing in:</span>
          <span className="font-medium">{businessIdeaTitle}</span>
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-gray-600">Amount:</span>
          <span className="text-xl font-bold text-primary-600">${amount}</span>
        </div>
      </div>

      <div>
        <label className="label">Card Information</label>
        <div className="mt-1 p-4 border border-gray-300 rounded-lg">
          <CardElement options={cardElementOptions} />
        </div>
      </div>

      <div className="flex items-center text-sm text-gray-500">
        <Lock className="h-4 w-4 mr-2" />
        <span>Your payment information is secure and encrypted</span>
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-outline btn-md"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!stripe || isProcessing}
          className="btn btn-primary btn-md"
        >
          {isProcessing ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          ) : (
            <>
              <CreditCard className="h-4 w-4 mr-2" />
              Invest ${amount}
            </>
          )}
        </button>
      </div>
    </form>
  )
}

const StripePayment = ({ 
  isOpen, 
  onClose, 
  amount, 
  businessIdeaId, 
  businessIdeaTitle, 
  onSuccess 
}) => {
  if (!isOpen) return null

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
            <h2 className="text-xl font-semibold text-gray-900">Complete Investment</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <Elements stripe={stripePromise}>
            <PaymentForm
              amount={amount}
              businessIdeaId={businessIdeaId}
              businessIdeaTitle={businessIdeaTitle}
              onSuccess={onSuccess}
              onCancel={onClose}
            />
          </Elements>
        </motion.div>
      </div>
    </div>
  )
}

export default StripePayment
