import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, 
  Users, 
  Lightbulb, 
  DollarSign, 
  Activity,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    users: { total: 1234, growth: 12.5, trend: 'up' },
    ideas: { total: 456, growth: 8.2, trend: 'up' },
    funding: { total: 2100000, growth: 23.1, trend: 'up' },
    transactions: { total: 789, growth: -2.1, trend: 'down' }
  })

  const [chartData, setChartData] = useState({
    userGrowth: [100, 120, 150, 180, 200, 250, 300],
    ideaSubmissions: [20, 25, 30, 35, 40, 45, 50],
    fundingAmounts: [50000, 75000, 100000, 125000, 150000, 175000, 200000]
  })

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num)
  }

  const stats = [
    {
      label: 'Total Users',
      value: formatNumber(analytics.users.total),
      change: analytics.users.growth,
      trend: analytics.users.trend,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Business Ideas',
      value: formatNumber(analytics.ideas.total),
      change: analytics.ideas.growth,
      trend: analytics.ideas.trend,
      icon: Lightbulb,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      label: 'Total Funding',
      value: formatCurrency(analytics.funding.total),
      change: analytics.funding.growth,
      trend: analytics.funding.trend,
      icon: DollarSign,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      label: 'Transactions',
      value: formatNumber(analytics.transactions.total),
      change: analytics.transactions.growth,
      trend: analytics.transactions.trend,
      icon: Activity,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                <div className="flex items-center mt-2">
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span className={`text-sm font-medium ${
                    stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {Math.abs(stat.change)}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
                </div>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Growth</h3>
          <div className="h-64 flex items-end space-x-2">
            {chartData.userGrowth.map((value, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className="bg-blue-500 rounded-t w-full transition-all duration-500 hover:bg-blue-600"
                  style={{ height: `${(value / Math.max(...chartData.userGrowth)) * 200}px` }}
                />
                <span className="text-xs text-gray-500 mt-2">
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][index]}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Idea Submissions Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Idea Submissions</h3>
          <div className="h-64 flex items-end space-x-2">
            {chartData.ideaSubmissions.map((value, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className="bg-green-500 rounded-t w-full transition-all duration-500 hover:bg-green-600"
                  style={{ height: `${(value / Math.max(...chartData.ideaSubmissions)) * 200}px` }}
                />
                <span className="text-xs text-gray-500 mt-2">
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][index]}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Activity</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">47</div>
            <div className="text-sm text-gray-500">New Users Today</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">12</div>
            <div className="text-sm text-gray-500">Ideas Submitted</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">$45,000</div>
            <div className="text-sm text-gray-500">Funding Raised</div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default AdminAnalytics