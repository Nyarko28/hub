import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  CreditCard, 
  Globe, 
  CheckCircle,
  DollarSign,
  Smartphone,
  Shield,
  Zap
} from 'lucide-react'

const PaymentMethodSelector = ({ 
  amount, 
  businessIdeaId, 
  businessIdeaTitle, 
  onSuccess, 
  onCancel 
}) => {
  const [selectedMethod, setSelectedMethod] = useState('')

  const paymentMethods = [
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'International payments with cards',
      icon: CreditCard,
      features: ['Visa, Mastercard, Amex', 'International support', 'Instant processing'],
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      currency: 'USD',
      symbol: '$'
    },
    {
      id: 'paystack',
      name: 'Paystack',
      description: 'African payments made easy',
      icon: Globe,
      features: ['Nigerian cards & banks', 'Mobile money', 'Local bank transfers'],
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      currency: 'NGN',
      symbol: '₦'
    }
  ]

  const handleMethodSelect = (methodId) => {
    setSelectedMethod(methodId)
  }

  const handleProceed = () => {
    if (selectedMethod) {
      onSuccess?.(selectedMethod)
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onCancel} />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full p-6"
        >
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Choose Payment Method</h2>
            <p className="text-gray-600">Select your preferred payment method for this investment</p>
          </div>

          {/* Investment Summary */}
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Investment Summary</h3>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Investing in:</span>
              <span className="font-medium">{businessIdeaTitle}</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-gray-600">Amount:</span>
              <span className="text-lg font-bold text-primary-600">${amount}</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {paymentMethods.map((method) => (
              <motion.div
                key={method.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleMethodSelect(method.id)}
                className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedMethod === method.id
                    ? `${method.borderColor} ${method.bgColor} ring-2 ring-opacity-50`
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${method.bgColor} mr-3`}>
                      <method.icon className={`h-6 w-6 ${method.color}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{method.name}</h3>
                      <p className="text-sm text-gray-600">{method.description}</p>
                    </div>
                  </div>
                  
                  {selectedMethod === method.id && (
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  )}
                </div>

                <div className="space-y-2">
                  {method.features.map((feature, index) => (
                    <div key={index} className="flex items-center text-sm text-gray-600">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2" />
                      {feature}
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Currency:</span>
                    <span className="text-sm font-medium">{method.currency}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Security Notice */}
          <div className="bg-blue-50 p-4 rounded-lg mb-6">
            <div className="flex items-start">
              <Shield className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-blue-900">Secure Payment</h4>
                <p className="text-sm text-blue-800 mt-1">
                  All payments are processed securely using industry-standard encryption. 
                  Your payment information is never stored on our servers.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              onClick={onCancel}
              className="btn btn-outline btn-md"
            >
              Cancel
            </button>
            
            <button
              onClick={handleProceed}
              disabled={!selectedMethod}
              className="btn btn-primary btn-md"
            >
              <Zap className="h-4 w-4 mr-2" />
              Proceed with {selectedMethod ? paymentMethods.find(m => m.id === selectedMethod)?.name : 'Payment'}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default PaymentMethodSelector
