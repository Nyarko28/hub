import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../contexts/AuthContext'
import { 
  Lightbulb, 
  DollarSign, 
  Users, 
  TrendingUp,
  Plus,
  Eye,
  Heart,
  Star,
  Clock,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react'
import { businessIdeasAPI, paymentsAPI } from '../services/api'

const RoleDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({})
  const [recentIdeas, setRecentIdeas] = useState([])
  const [recentTransactions, setRecentTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [user?.role])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      
      // Fetch data based on user role
      if (user?.role === 'entrepreneur') {
        await fetchEntrepreneurData()
      } else if (user?.role === 'investor') {
        await fetchInvestorData()
      } else if (user?.role === 'volunteer') {
        await fetchVolunteerData()
      } else if (user?.role === 'admin') {
        await fetchAdminData()
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchEntrepreneurData = async () => {
    try {
      const [ideasResponse, walletResponse] = await Promise.all([
        businessIdeasAPI.getMyIdeas(),
        paymentsAPI.getWallet()
      ])

      const ideas = ideasResponse.data.data?.ideas || []
      const wallet = walletResponse.data.data?.wallet

      setStats({
        ideasSubmitted: ideas.length,
        fundingReceived: ideas.reduce((sum, idea) => sum + (idea.funding_received || 0), 0),
        activeApplications: ideas.filter(idea => idea.status === 'pending').length,
        volunteersConnected: 5 // Mock data
      })

      setRecentIdeas(ideas.slice(0, 3))
    } catch (error) {
      console.error('Failed to fetch entrepreneur data:', error)
    }
  }

  const fetchInvestorData = async () => {
    try {
      const [ideasResponse, investmentsResponse, walletResponse] = await Promise.all([
        businessIdeasAPI.getIdeas({ limit: 10 }),
        businessIdeasAPI.getInvestments(),
        paymentsAPI.getWallet()
      ])

      const ideas = ideasResponse.data.data?.ideas || []
      const investments = investmentsResponse.data.data?.investments || []
      const wallet = walletResponse.data.data?.wallet

      setStats({
        ideasReviewed: ideas.length,
        totalInvested: investments.reduce((sum, inv) => sum + (inv.amount || 0), 0),
        activeInvestments: investments.filter(inv => inv.status === 'active').length,
        roi: 15.2 // Mock data
      })

      setRecentIdeas(ideas.slice(0, 3))
    } catch (error) {
      console.error('Failed to fetch investor data:', error)
    }
  }

  const fetchVolunteerData = async () => {
    try {
      const [applicationsResponse, ideasResponse] = await Promise.all([
        businessIdeasAPI.getVolunteerApplications(),
        businessIdeasAPI.getIdeas({ limit: 10 })
      ])

      const applications = applicationsResponse.data.data?.applications || []
      const ideas = ideasResponse.data.data?.ideas || []

      setStats({
        projectsMentored: applications.filter(app => app.status === 'accepted').length,
        hoursVolunteered: 156, // Mock data
        activeMentorships: applications.filter(app => app.status === 'accepted').length,
        rating: 4.9 // Mock data
      })

      setRecentIdeas(ideas.slice(0, 3))
    } catch (error) {
      console.error('Failed to fetch volunteer data:', error)
    }
  }

  const fetchAdminData = async () => {
    try {
      // Mock admin data
      setStats({
        totalUsers: 1234,
        businessIdeas: 456,
        totalFunding: 2100000,
        successRate: 87
      })

      setRecentIdeas([])
    } catch (error) {
      console.error('Failed to fetch admin data:', error)
    }
  }

  const getRoleBasedContent = () => {
    switch (user?.role) {
      case 'entrepreneur':
        return {
          title: 'Entrepreneur Dashboard',
          subtitle: 'Manage your business ideas and track funding',
          stats: [
            { label: 'Ideas Submitted', value: stats.ideasSubmitted || 0, icon: Lightbulb, color: 'text-blue-600' },
            { label: 'Funding Received', value: `$${(stats.fundingReceived || 0).toLocaleString()}`, icon: DollarSign, color: 'text-green-600' },
            { label: 'Active Applications', value: stats.activeApplications || 0, icon: TrendingUp, color: 'text-purple-600' },
            { label: 'Volunteers Connected', value: stats.volunteersConnected || 0, icon: Users, color: 'text-orange-600' }
          ],
          actions: [
            { label: 'Submit New Idea', icon: Plus, href: '/ideas/new' },
            { label: 'View My Ideas', icon: Eye, href: '/ideas/my' },
            { label: 'Apply for Funding', icon: DollarSign, href: '/funding/apply' }
          ]
        }
      case 'investor':
        return {
          title: 'Investor Dashboard',
          subtitle: 'Discover and fund promising business ideas',
          stats: [
            { label: 'Ideas Reviewed', value: stats.ideasReviewed || 0, icon: Eye, color: 'text-blue-600' },
            { label: 'Total Invested', value: `$${(stats.totalInvested || 0).toLocaleString()}`, icon: DollarSign, color: 'text-green-600' },
            { label: 'Active Investments', value: stats.activeInvestments || 0, icon: TrendingUp, color: 'text-purple-600' },
            { label: 'ROI', value: `${stats.roi || 0}%`, icon: TrendingUp, color: 'text-orange-600' }
          ],
          actions: [
            { label: 'Browse Ideas', icon: Lightbulb, href: '/ideas' },
            { label: 'My Investments', icon: DollarSign, href: '/investments' },
            { label: 'Portfolio', icon: TrendingUp, href: '/portfolio' }
          ]
        }
      case 'volunteer':
        return {
          title: 'Volunteer Dashboard',
          subtitle: 'Help entrepreneurs succeed with your expertise',
          stats: [
            { label: 'Projects Mentored', value: stats.projectsMentored || 0, icon: Users, color: 'text-blue-600' },
            { label: 'Hours Volunteered', value: stats.hoursVolunteered || 0, icon: Clock, color: 'text-green-600' },
            { label: 'Active Mentorships', value: stats.activeMentorships || 0, icon: Heart, color: 'text-purple-600' },
            { label: 'Rating', value: `${stats.rating || 0}/5`, icon: Star, color: 'text-orange-600' }
          ],
          actions: [
            { label: 'Browse Projects', icon: Lightbulb, href: '/projects' },
            { label: 'My Applications', icon: Users, href: '/volunteer/applications' },
            { label: 'Profile', icon: Users, href: '/profile' }
          ]
        }
      case 'admin':
        return {
          title: 'Admin Dashboard',
          subtitle: 'Manage users, ideas, and platform operations',
          stats: [
            { label: 'Total Users', value: stats.totalUsers || 0, icon: Users, color: 'text-blue-600' },
            { label: 'Business Ideas', value: stats.businessIdeas || 0, icon: Lightbulb, color: 'text-green-600' },
            { label: 'Total Funding', value: `$${(stats.totalFunding || 0).toLocaleString()}`, icon: DollarSign, color: 'text-purple-600' },
            { label: 'Success Rate', value: `${stats.successRate || 0}%`, icon: TrendingUp, color: 'text-orange-600' }
          ],
          actions: [
            { label: 'Manage Users', icon: Users, href: '/admin/users' },
            { label: 'Review Ideas', icon: Lightbulb, href: '/admin/ideas' },
            { label: 'Analytics', icon: BarChart3, href: '/admin/analytics' }
          ]
        }
      default:
        return {
          title: 'Welcome to Startup Hub',
          subtitle: 'Choose your role to get started',
          stats: [],
          actions: []
        }
    }
  }

  const content = getRoleBasedContent()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{content.title}</h1>
        <p className="mt-1 text-sm text-gray-500">{content.subtitle}</p>
      </div>

      {/* Stats Grid */}
      {content.stats.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {content.stats.map((stat, index) => (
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
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      {content.actions.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {content.actions.map((action, index) => (
              <motion.a
                key={action.label}
                href={action.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary-300 transition-colors"
              >
                <action.icon className="h-5 w-5 text-primary-600 mr-3" />
                <span className="font-medium text-gray-900">{action.label}</span>
              </motion.a>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {recentIdeas.length > 0 ? (
            recentIdeas.map((idea, index) => (
              <motion.div
                key={idea.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="flex items-center p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <Lightbulb className="h-4 w-4 text-primary-600" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-medium text-gray-900">{idea.title}</p>
                  <p className="text-sm text-gray-500">
                    {user?.role === 'entrepreneur' ? 'Your idea' : 'New idea posted'} • {new Date(idea.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    idea.status === 'approved' ? 'bg-green-100 text-green-800' :
                    idea.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {idea.status}
                  </span>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Activity className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>

      {/* Charts Section (for admin) */}
      {user?.role === 'admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Growth</h3>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <BarChart3 className="h-12 w-12 text-gray-300" />
              <span className="ml-2">Chart coming soon</span>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Distribution</h3>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <PieChart className="h-12 w-12 text-gray-300" />
              <span className="ml-2">Chart coming soon</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RoleDashboard
