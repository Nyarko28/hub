import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AdminAnalytics from '../components/AdminAnalytics';
import AuditLogs from '../components/AuditLogs';
import Chat from '../components/Chat';
import VideoCall from '../components/VideoCall';
import FileUpload from '../components/FileUpload';
import NotificationsCenter from '../components/NotificationsCenter';
import { motion } from 'framer-motion';
import { 
  Users, 
  Lightbulb, 
  DollarSign, 
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('overview')

  const stats = [
    { label: 'Total Users', value: '1,234', icon: Users, color: 'text-blue-600', change: '+12%' },
    { label: 'Business Ideas', value: '456', icon: Lightbulb, color: 'text-green-600', change: '+8%' },
    { label: 'Total Funding', value: '$2.1M', icon: DollarSign, color: 'text-purple-600', change: '+23%' },
    { label: 'Success Rate', value: '87%', icon: TrendingUp, color: 'text-orange-600', change: '+5%' }
  ]

  const recentActivities = [
    { type: 'user', message: 'New user registered', time: '2 minutes ago', status: 'success' },
    { type: 'idea', message: 'Business idea submitted for review', time: '15 minutes ago', status: 'pending' },
    { type: 'funding', message: 'Funding application approved', time: '1 hour ago', status: 'success' },
    { type: 'user', message: 'User account suspended', time: '2 hours ago', status: 'warning' },
    { type: 'idea', message: 'Business idea rejected', time: '3 hours ago', status: 'error' }
  ];

  const pendingReviews = [
    {
      id: 1,
      type: 'business_idea',
      title: 'AI-Powered Crop Monitoring System',
      author: 'John Smith',
      submittedAt: '2024-01-20',
      status: 'pending'
    },
    {
      id: 2,
      type: 'funding_application',
      title: 'Funding Application - $25,000',
      author: 'Sarah Johnson',
      submittedAt: '2024-01-19',
      status: 'pending'
    },
    {
      id: 3,
      type: 'user_verification',
      title: 'User Verification Request',
      author: 'Mike Chen',
      submittedAt: '2024-01-18',
      status: 'pending'
    }
  ]

  const getActivityIcon = (type) => {
    switch (type) {
      case 'user': return Users
      case 'idea': return Lightbulb
      case 'funding': return DollarSign
      default: return TrendingUp
    }
  }

  const getActivityColor = (status) => {
    switch (status) {
      case 'success': return 'text-green-600'
      case 'warning': return 'text-yellow-600'
      case 'error': return 'text-red-600'
      case 'pending': return 'text-blue-600'
      default: return 'text-gray-600'
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'ideas', label: 'Ideas', icon: Lightbulb },
    { id: 'funding', label: 'Funding', icon: DollarSign }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage users, ideas, and platform operations
        </p>
        {/* Analytics dashboard */}
        <AdminAnalytics />
        <div className="mt-6">
          <Link to="/kyc" className="text-blue-600 hover:underline font-medium">
            Go to KYC Verification
          </Link>
        </div>
        {/* New Features */}
        <div className="mt-6 space-y-4">
          <NotificationsCenter />
          <AuditLogs />
          <Chat />
          <VideoCall />
          <FileUpload label="Upload KYC/Business Document" />
        </div>
        {/* Future: Add KYC, push notifications, forums, etc. here */}
      </div>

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
            <div className="flex items-center">
              <div className={`p-2 rounded-lg bg-gray-50 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                <p className="text-sm text-green-600">{stat.change}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-4 w-4 inline mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {recentActivities.map((activity, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className="flex items-center p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-shrink-0">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getActivityColor(activity.status)}`}>
                            {React.createElement(getActivityIcon(activity.type), { className: "h-4 w-4" })}
                          </div>
                        </div>
                        <div className="ml-4 flex-1">
                          <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                          <p className="text-sm text-gray-500">{activity.time}</p>
                        </div>
                        <div className="flex-shrink-0">
                          {activity.status === 'success' && <CheckCircle className="h-5 w-5 text-green-500" />}
                          {activity.status === 'warning' && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                          {activity.status === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
                          {activity.status === 'pending' && <Clock className="h-5 w-5 text-blue-500" />}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Pending Reviews */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Reviews</h3>
                  <div className="space-y-4">
                    {pendingReviews.map((review, index) => (
                      <motion.div
                        key={review.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">{review.title}</h4>
                            <p className="text-sm text-gray-500">by {review.author}</p>
                            <p className="text-xs text-gray-400">{review.submittedAt}</p>
                          </div>
                          <div className="flex space-x-2">
                            <button className="btn btn-primary btn-sm">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </button>
                            <button className="btn btn-outline btn-sm">
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    placeholder="Search users..."
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <select className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                    <option value="all">All Roles</option>
                    <option value="entrepreneur">Entrepreneurs</option>
                    <option value="investor">Investors</option>
                    <option value="volunteer">Volunteers</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>

              {/* Users Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {[
                      { id: 1, name: 'John Smith', email: 'john@example.com', role: 'Entrepreneur', status: 'Active', joined: '2024-01-15', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face' },
                      { id: 2, name: 'Sarah Johnson', email: 'sarah@example.com', role: 'Investor', status: 'Active', joined: '2024-01-10', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face' },
                      { id: 3, name: 'Mike Chen', email: 'mike@example.com', role: 'Volunteer', status: 'Pending', joined: '2024-01-20', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face' },
                      { id: 4, name: 'Admin User', email: 'admin@example.com', role: 'Admin', status: 'Active', joined: '2024-01-01', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face' }
                    ].map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <img className="h-10 w-10 rounded-full" src={user.avatar} alt={user.name} />
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {user.joined}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-primary-600 hover:text-primary-900">Edit</button>
                            <button className="text-red-600 hover:text-red-900">Suspend</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Ideas Tab */}
          {activeTab === 'ideas' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Business Ideas Management</h3>
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    placeholder="Search ideas..."
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <select className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {/* Ideas Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { id: 1, title: 'AI-Powered Crop Monitoring', author: 'John Smith', category: 'Agriculture', status: 'Pending', funding: '$25,000', investors: 5, created: '2024-01-20' },
                  { id: 2, title: 'Eco-Friendly Packaging', author: 'Sarah Johnson', category: 'Sustainability', status: 'Approved', funding: '$50,000', investors: 12, created: '2024-01-18' },
                  { id: 3, title: 'Mobile Health App', author: 'Mike Chen', category: 'Healthcare', status: 'Rejected', funding: '$15,000', investors: 2, created: '2024-01-15' },
                  { id: 4, title: 'Smart Home Security', author: 'Alice Brown', category: 'Technology', status: 'Pending', funding: '$75,000', investors: 8, created: '2024-01-22' }
                ].map((idea) => (
                  <div key={idea.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">{idea.title}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        idea.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        idea.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {idea.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">by {idea.author}</p>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Category:</span>
                        <span className="font-medium">{idea.category}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Funding Goal:</span>
                        <span className="font-medium text-green-600">{idea.funding}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Investors:</span>
                        <span className="font-medium">{idea.investors}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Created:</span>
                        <span className="font-medium">{idea.created}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="flex-1 px-3 py-2 bg-primary-500 text-white text-sm rounded-md hover:bg-primary-600">
                        View Details
                      </button>
                      {idea.status === 'Pending' && (
                        <>
                          <button className="px-3 py-2 bg-green-500 text-white text-sm rounded-md hover:bg-green-600">
                            Approve
                          </button>
                          <button className="px-3 py-2 bg-red-500 text-white text-sm rounded-md hover:bg-red-600">
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Funding Tab */}
          {activeTab === 'funding' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Funding Management</h3>
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    placeholder="Search transactions..."
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <select className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                    <option value="all">All Types</option>
                    <option value="investment">Investments</option>
                    <option value="withdrawal">Withdrawals</option>
                    <option value="refund">Refunds</option>
                  </select>
                </div>
              </div>

              {/* Funding Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <div className="text-2xl font-bold text-green-600">$2.1M</div>
                  <div className="text-sm text-gray-500">Total Funding</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <div className="text-2xl font-bold text-blue-600">$45K</div>
                  <div className="text-sm text-gray-500">This Month</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <div className="text-2xl font-bold text-purple-600">156</div>
                  <div className="text-sm text-gray-500">Transactions</div>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <div className="text-2xl font-bold text-orange-600">$12K</div>
                  <div className="text-sm text-gray-500">Pending</div>
                </div>
              </div>

              {/* Transactions Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {[
                      { id: 1, description: 'Investment in AI Crop Monitoring', type: 'Investment', amount: '$5,000', status: 'Completed', date: '2024-01-20', user: 'John Smith' },
                      { id: 2, description: 'Withdrawal to Bank Account', type: 'Withdrawal', amount: '$2,500', status: 'Pending', date: '2024-01-19', user: 'Sarah Johnson' },
                      { id: 3, description: 'Refund for Failed Investment', type: 'Refund', amount: '$1,000', status: 'Completed', date: '2024-01-18', user: 'Mike Chen' },
                      { id: 4, description: 'Investment in Eco Packaging', type: 'Investment', amount: '$10,000', status: 'Completed', date: '2024-01-17', user: 'Alice Brown' }
                    ].map((transaction) => (
                      <tr key={transaction.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{transaction.description}</div>
                            <div className="text-sm text-gray-500">by {transaction.user}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            transaction.type === 'Investment' ? 'bg-green-100 text-green-800' :
                            transaction.type === 'Withdrawal' ? 'bg-blue-100 text-blue-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {transaction.amount}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            transaction.status === 'Completed' ? 'bg-green-100 text-green-800' :
                            transaction.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {transaction.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {transaction.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-primary-600 hover:text-primary-900">View</button>
                            {transaction.status === 'Pending' && (
                              <button className="text-green-600 hover:text-green-900">Approve</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminPage
