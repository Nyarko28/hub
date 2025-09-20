import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  CreditCard, 
  CheckCircle, 
  AlertCircle,
  DollarSign,
  X,
  Smartphone,
  Globe
} from 'lucide-react'
import { paymentsAPI } from '../services/api'
import toast from 'react-hot-toast'

const PaystackWithdrawal = ({ 
  isOpen, 
  onClose, 
  walletBalance, 
  onSuccess 
}) => {
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [banks, setBanks] = useState([])
  const [formData, setFormData] = useState({
    amount: '',
    account_number: '',
    bank_code: '',
    account_name: ''
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isOpen) {
      fetchBanks()
    }
  }, [isOpen])

  const fetchBanks = async () => {
    try {
      const response = await paymentsAPI.getPaystackBanks()
      if (response.data.success) {
        setBanks(response.data.data)
      }
    } catch (error) {
      console.error('Failed to fetch banks:', error)
    }
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.amount || parseFloat(formData.amount) < 100) {
      newErrors.amount = 'Minimum withdrawal amount is ₦100'
    }

    if (parseFloat(formData.amount) > walletBalance) {
      newErrors.amount = 'Insufficient balance'
    }

    if (!formData.account_number) {
      newErrors.account_number = 'Account number is required'
    }

    if (!formData.bank_code) {
      newErrors.bank_code = 'Please select a bank'
    }

    if (!formData.account_name) {
      newErrors.account_name = 'Account name is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleWithdraw = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const response = await paymentsAPI.paystackTransfer({
        account_number: formData.account_number,
        bank_code: formData.bank_code,
        account_name: formData.account_name,
        amount: parseFloat(formData.amount)
      })

      if (response.data.success) {
        setStep(3)
        onSuccess?.(response.data.data.transaction)
        toast.success('Withdrawal initiated successfully!')
      } else {
        toast.error(response.data.message || 'Withdrawal failed')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Withdrawal failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setStep(1)
    setFormData({
      amount: '',
      account_number: '',
      bank_code: '',
      account_name: ''
    })
    setErrors({})
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={handleClose} />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              {step > 1 && (
                <button
                  onClick={() => setStep(step - 1)}
                  className="mr-3 p-1 hover:bg-gray-100 rounded-full"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
              <h2 className="text-xl font-semibold text-gray-900">
                {step === 1 && 'Withdraw Funds'}
                {step === 2 && 'Bank Details'}
                {step === 3 && 'Withdrawal Complete'}
              </h2>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Step 1: Amount */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Available Balance:</span>
                  <span className="text-xl font-bold text-green-600">
                    ₦{walletBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              <div>
                <label className="label">Withdrawal Amount (₦)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', e.target.value)}
                  className={`input mt-1 ${errors.amount ? 'border-red-500' : ''}`}
                  placeholder="Enter amount"
                  min="100"
                  max={walletBalance}
                />
                {errors.amount && (
                  <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Minimum: ₦100 | Maximum: ₦{walletBalance.toLocaleString()}
                </p>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-start">
                  <Globe className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-blue-900">Paystack Transfer</h4>
                    <p className="text-sm text-blue-800 mt-1">
                      Funds will be transferred directly to your Nigerian bank account
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!formData.amount || parseFloat(formData.amount) < 100}
                className="btn btn-primary btn-lg w-full"
              >
                Continue
              </button>
            </div>
          )}

          {/* Step 2: Bank Details */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="label">Select Bank</label>
                <select
                  value={formData.bank_code}
                  onChange={(e) => handleInputChange('bank_code', e.target.value)}
                  className={`input mt-1 ${errors.bank_code ? 'border-red-500' : ''}`}
                >
                  <option value="">Choose your bank</option>
                  {banks.map((bank) => (
                    <option key={bank.code} value={bank.code}>
                      {bank.name}
                    </option>
                  ))}
                </select>
                {errors.bank_code && (
                  <p className="text-red-500 text-sm mt-1">{errors.bank_code}</p>
                )}
              </div>

              <div>
                <label className="label">Account Number</label>
                <input
                  type="text"
                  value={formData.account_number}
                  onChange={(e) => handleInputChange('account_number', e.target.value)}
                  className={`input mt-1 ${errors.account_number ? 'border-red-500' : ''}`}
                  placeholder="Enter account number"
                />
                {errors.account_number && (
                  <p className="text-red-500 text-sm mt-1">{errors.account_number}</p>
                )}
              </div>

              <div>
                <label className="label">Account Name</label>
                <input
                  type="text"
                  value={formData.account_name}
                  onChange={(e) => handleInputChange('account_name', e.target.value)}
                  className={`input mt-1 ${errors.account_name ? 'border-red-500' : ''}`}
                  placeholder="Enter account holder name"
                />
                {errors.account_name && (
                  <p className="text-red-500 text-sm mt-1">{errors.account_name}</p>
                )}
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-yellow-900">Important</h4>
                    <p className="text-sm text-yellow-800 mt-1">
                      Please ensure the account details are correct. Incorrect details may result in failed transfers.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setStep(1)}
                  className="btn btn-outline btn-md flex-1"
                >
                  Back
                </button>
                <button
                  onClick={handleWithdraw}
                  disabled={isLoading}
                  className="btn btn-primary btn-md flex-1"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    'Withdraw ₦' + parseFloat(formData.amount || 0).toLocaleString()
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Withdrawal Initiated!</h3>
              <p className="text-gray-600 mb-6">
                Your withdrawal of ₦{parseFloat(formData.amount).toLocaleString()} has been initiated. 
                It will be processed within 1-3 business days.
              </p>
              <button
                onClick={handleClose}
                className="btn btn-primary btn-md"
              >
                Done
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default PaystackWithdrawal
