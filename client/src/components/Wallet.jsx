import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  Wallet as WalletIcon, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard,
  History,
  Plus,
  Globe
} from 'lucide-react'
import { paymentsAPI } from '../services/api'
import PaystackWithdrawal from './PaystackWithdrawal'
import toast from 'react-hot-toast'

const Wallet = () => {
  const [wallet, setWallet] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showWithdrawForm, setShowWithdrawForm] = useState(false)
  const [showPaystackWithdrawal, setShowPaystackWithdrawal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawMethod, setWithdrawMethod] = useState('bank')
  const [showAddFunds, setShowAddFunds] = useState(false)
  const [topUpAmount, setTopUpAmount] = useState('')
  const [isTopUpLoading, setIsTopUpLoading] = useState(false)
  const [paymentMethods, setPaymentMethods] = useState([])
  const [isPmLoading, setIsPmLoading] = useState(false)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchWalletData()
  }, [])

  const fetchWalletData = async () => {
    try {
      setIsLoading(true)
      const [walletResponse, transactionsResponse] = await Promise.all([
        paymentsAPI.getWallet(),
        paymentsAPI.getTransactions()
      ])

      if (walletResponse.data.success) {
        setWallet(walletResponse.data.data.wallet)
      }

      if (transactionsResponse.data.success) {
        setTransactions(transactionsResponse.data.data.transactions)
      }
    } catch (error) {
      toast.error('Failed to load wallet data')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPaymentMethods = async () => {
    try {
      setIsPmLoading(true)
      const res = await paymentsAPI.getPaymentMethods()
      if (res.data.success) {
        setPaymentMethods(res.data.data.methods || [])
      }
    } catch (e) {
      // optional toast
    } finally {
      setIsPmLoading(false)
    }
  }

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) < 10) {
      toast.error('Minimum withdrawal amount is $10')
      return
    }

    if (parseFloat(withdrawAmount) > wallet.balance) {
      toast.error('Insufficient balance')
      return
    }

    try {
      const response = await paymentsAPI.withdrawFunds({
        amount: parseFloat(withdrawAmount),
        method: withdrawMethod
      })

      if (response.data.success) {
        toast.success('Withdrawal request submitted successfully')
        setShowWithdrawForm(false)
        setWithdrawAmount('')
        fetchWalletData()
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Withdrawal failed')
    }
  }

  const totals = useMemo(() => {
    const completed = transactions.filter(t => t.status === 'completed')
    const sumBy = (pred) => completed.filter(pred).reduce((s, t) => s + parseFloat(t.amount), 0)
    return {
      invested: sumBy(t => t.type === 'investment'),
      deposits: sumBy(t => t.type === 'deposit'),
      withdrawals: sumBy(t => t.type === 'withdrawal'),
      payments: sumBy(t => t.type === 'payment'),
    }
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchType = typeFilter === 'all' || t.type === typeFilter
      const matchStatus = statusFilter === 'all' || t.status === statusFilter
      const matchText = !searchTerm || (t.description || t.type || '').toLowerCase().includes(searchTerm.toLowerCase())
      return matchType && matchStatus && matchText
    })
  }, [transactions, typeFilter, statusFilter, searchTerm])

  const handleTopUp = async () => {
    if (!topUpAmount || parseFloat(topUpAmount) < 1) {
      toast.error('Enter a valid amount')
      return
    }
    const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
    if (!stripeKey) {
      toast.error('Stripe is not configured. Set VITE_STRIPE_PUBLISHABLE_KEY to enable top-ups.')
      return
    }
    setIsTopUpLoading(true)
    try {
      const resp = await paymentsAPI.createPaymentIntent({ amount: parseFloat(topUpAmount) })
      if (!resp.data.success) throw new Error(resp.data.message || 'Failed to create payment')
      toast.success('Payment intent created. Complete payment in the investment modal flow.')
      setShowAddFunds(false)
      setTopUpAmount('')
    } catch (e) {
      toast.error(e.message || 'Top-up failed')
    } finally {
      setIsTopUpLoading(false)
    }
  }

  const removePaymentMethod = async (id) => {
    try {
      await paymentsAPI.removePaymentMethod(id)
      await fetchPaymentMethods()
      toast.success('Payment method removed')
    } catch (e) {
      toast.error('Failed to remove method')
    }
  }

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit':
        return <ArrowDownLeft className="h-4 w-4 text-green-600" />
      case 'withdrawal':
        return <ArrowUpRight className="h-4 w-4 text-red-600" />
      case 'investment':
        return <TrendingUp className="h-4 w-4 text-blue-600" />
      case 'payment':
        return <CreditCard className="h-4 w-4 text-purple-600" />
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />
    }
  }

  const getTransactionColor = (type) => {
    switch (type) {
      case 'deposit':
      case 'investment':
        return 'text-green-600'
      case 'withdrawal':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Wallet Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">My Wallet</h2>
            <p className="text-primary-100">Manage your funds and transactions</p>
          </div>
          <WalletIcon className="h-12 w-12 text-primary-200" />
        </div>
      </div>

      {/* Balance Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Available Balance</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${wallet?.balance?.toLocaleString() || '0.00'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Invested</p>
              <p className="text-2xl font-semibold text-gray-900">
                ${totals.invested.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <History className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Transactions</p>
              <p className="text-2xl font-semibold text-gray-900">
                {transactions.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => setShowAddFunds(true)}
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Plus className="h-5 w-5 text-primary-600 mr-3" />
            <span className="font-medium text-gray-900">Add Funds</span>
          </button>
          
          <div className="space-y-2">
            <button 
              onClick={() => setShowWithdrawForm(true)}
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors w-full"
            >
              <ArrowUpRight className="h-5 w-5 text-primary-600 mr-3" />
              <span className="font-medium text-gray-900">Withdraw (Stripe)</span>
            </button>
            
            <button 
              onClick={() => setShowPaystackWithdrawal(true)}
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors w-full"
            >
              <Globe className="h-5 w-5 text-green-600 mr-3" />
              <span className="font-medium text-gray-900">Withdraw (Paystack)</span>
            </button>
          </div>
          
          <button className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <CreditCard className="h-5 w-5 text-primary-600 mr-3" />
            <span className="font-medium text-gray-900">Payment Methods</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Search</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input"
              placeholder="Find by description"
            />
          </div>
          <div>
            <label className="label">Type</label>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input">
              <option value="all">All</option>
              <option value="deposit">Deposit</option>
              <option value="withdrawal">Withdrawal</option>
              <option value="investment">Investment</option>
              <option value="payment">Payment</option>
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input">
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div className="flex items-end">
            <div className="text-sm text-gray-600">
              Totals: +${totals.deposits.toLocaleString()} / -${totals.withdrawals.toLocaleString()} / Invested ${totals.invested.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredTransactions.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <History className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p>No transactions yet</p>
            </div>
          ) : (
            filteredTransactions.slice(0, 10).map((transaction, index) => (
              <motion.div
                key={transaction.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="p-6 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    {getTransactionIcon(transaction.type)}
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-900">
                      {transaction.description || transaction.type}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className={`text-sm font-medium ${getTransactionColor(transaction.type)}`}>
                    {transaction.type === 'withdrawal' ? '-' : '+'}${transaction.amount}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {transaction.status}
                  </p>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Withdraw Form Modal */}
      {showWithdrawForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowWithdrawForm(false)} />
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Withdraw Funds</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="label">Amount</label>
                  <div className="mt-1 relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="input pl-10"
                      placeholder="0.00"
                      min="10"
                      step="0.01"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">
                    Available: ${wallet?.balance?.toFixed(2)}
                  </p>
                </div>

                <div>
                  <label className="label">Withdrawal Method</label>
                  <select
                    value={withdrawMethod}
                    onChange={(e) => setWithdrawMethod(e.target.value)}
                    className="input mt-1"
                  >
                    <option value="bank">Bank Transfer</option>
                    <option value="paypal">PayPal</option>
                    <option value="stripe">Stripe</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowWithdrawForm(false)}
                  className="btn btn-outline btn-md"
                >
                  Cancel
                </button>
                <button
                  onClick={handleWithdraw}
                  className="btn btn-primary btn-md"
                >
                  Withdraw
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Paystack Withdrawal Modal */}
      <PaystackWithdrawal
        isOpen={showPaystackWithdrawal}
        onClose={() => setShowPaystackWithdrawal(false)}
        walletBalance={wallet?.balance || 0}
        onSuccess={() => {
          setShowPaystackWithdrawal(false)
          fetchWalletData()
        }}
      />

      {/* Add Funds Modal (Stripe guard) */}
      {showAddFunds && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowAddFunds(false)} />
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Funds</h3>
              <div className="space-y-4">
                <div>
                  <label className="label">Amount (USD)</label>
                  <input
                    type="number"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="input"
                    placeholder="0.00"
                    min="1"
                    step="0.01"
                  />
                </div>
                <p className="text-sm text-gray-600">
                  Card top-ups use Stripe. Ensure environment variable VITE_STRIPE_PUBLISHABLE_KEY is set.
                </p>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button onClick={() => setShowAddFunds(false)} className="btn btn-outline btn-md">Cancel</button>
                <button onClick={handleTopUp} disabled={isTopUpLoading} className="btn btn-primary btn-md">
                  {isTopUpLoading ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" /> : 'Create Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Methods (read-only unless backend configured) */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Payment Methods</h3>
          <button onClick={fetchPaymentMethods} className="btn btn-outline btn-sm" disabled={isPmLoading}>
            {isPmLoading ? 'Loading…' : 'Refresh'}
          </button>
        </div>
        {paymentMethods.length === 0 ? (
          <p className="text-sm text-gray-600">No saved methods. Adding cards requires Stripe configuration.</p>
        ) : (
          <div className="space-y-2">
            {paymentMethods.map((m) => (
              <div key={m.id} className="flex items-center justify-between p-3 border border-gray-200 rounded">
                <div className="text-sm text-gray-800">{m.brand?.toUpperCase()} •••• {m.last4}</div>
                <button onClick={() => removePaymentMethod(m.id)} className="text-red-600 text-sm">Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Wallet
