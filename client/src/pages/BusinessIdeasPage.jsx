import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Search, 
  Filter, 
  Plus, 
  Heart, 
  Eye, 
  DollarSign,
  Calendar,
  MapPin,
  Star
} from 'lucide-react'
import BusinessIdeaForm from '../components/BusinessIdeaForm'
import BusinessIdeaModal from '../components/BusinessIdeaModal'
import { useAuth } from '../contexts/AuthContext'

const BusinessIdeasPage = () => {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [showForm, setShowForm] = useState(false)
  const [selectedIdea, setSelectedIdea] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [ideas, setIdeas] = useState([])

  const categories = [
    'all', 'technology', 'agriculture', 'e-commerce', 'healthcare',
    'education', 'finance', 'manufacturing', 'services', 'food_beverage'
  ]

  const mockIdeas = [
    {
      id: 1,
      title: 'AI-Powered Crop Monitoring System',
      description: 'Revolutionary agricultural technology using AI and IoT to monitor crop health and optimize yields.',
      category: 'technology',
      fundingGoal: 50000,
      fundingReceived: 25000,
      location: 'San Francisco, CA',
      author: 'John Smith',
      rating: 4.8,
      views: 1240,
      likes: 89,
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400',
      status: 'funding',
      createdAt: '2024-01-15'
    },
    {
      id: 2,
      title: 'Sustainable Packaging Solutions',
      description: 'Eco-friendly packaging alternatives for e-commerce businesses to reduce environmental impact.',
      category: 'e-commerce',
      fundingGoal: 30000,
      fundingReceived: 30000,
      location: 'Austin, TX',
      author: 'Sarah Johnson',
      rating: 4.9,
      views: 890,
      likes: 67,
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
      status: 'completed',
      createdAt: '2024-01-10'
    },
    {
      id: 3,
      title: 'Mobile Health Clinic Network',
      description: 'Bringing healthcare services to underserved rural communities through mobile clinics.',
      category: 'healthcare',
      fundingGoal: 75000,
      fundingReceived: 15000,
      location: 'Denver, CO',
      author: 'Dr. Michael Chen',
      rating: 4.7,
      views: 2100,
      likes: 156,
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400',
      status: 'funding',
      createdAt: '2024-01-20'
    }
  ]

  const handleIdeaClick = (idea) => {
    setSelectedIdea(idea)
    setShowModal(true)
  }

  const handleFormSuccess = (newIdea) => {
    setIdeas([newIdea, ...ideas])
    setShowForm(false)
  }

  const handleModalClose = () => {
    setShowModal(false)
    setSelectedIdea(null)
  }

  const filteredIdeas = ideas.length > 0 ? ideas : mockIdeas
  const filteredResults = filteredIdeas.filter(idea => {
    const matchesSearch = idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         idea.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || idea.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'funding': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      technology: 'bg-blue-100 text-blue-800',
      agriculture: 'bg-green-100 text-green-800',
      'e-commerce': 'bg-purple-100 text-purple-800',
      healthcare: 'bg-red-100 text-red-800',
      education: 'bg-yellow-100 text-yellow-800',
      finance: 'bg-indigo-100 text-indigo-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Business Ideas</h1>
          <p className="mt-1 text-sm text-gray-500">
            Discover innovative business ideas and support entrepreneurs
          </p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="btn btn-primary btn-md mt-4 sm:mt-0"
        >
          <Plus className="h-4 w-4 mr-2" />
          Submit Idea
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search ideas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input"
          >
            <option value="all">All Categories</option>
            {categories.slice(1).map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1).replace('_', ' ')}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="funding">Most Funded</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>
      </div>

      {/* Ideas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResults.map((idea, index) => (
          <motion.div
            key={idea.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => handleIdeaClick(idea)}
          >
            {/* Image */}
            <div className="aspect-w-16 aspect-h-9 bg-gray-200">
              <img
                src={idea.image}
                alt={idea.title}
                className="w-full h-48 object-cover"
              />
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(idea.category)}`}>
                  {idea.category.charAt(0).toUpperCase() + idea.category.slice(1).replace('_', ' ')}
                </span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(idea.status)}`}>
                  {idea.status.charAt(0).toUpperCase() + idea.status.slice(1)}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                {idea.title}
              </h3>

              {/* Description */}
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {idea.description}
              </p>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {idea.location}
                </div>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {new Date(idea.createdAt).toLocaleDateString()}
                </div>
              </div>

              {/* Funding Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Funding Progress</span>
                  <span className="font-medium">
                    ${idea.fundingReceived.toLocaleString()} / ${idea.fundingGoal.toLocaleString()}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(idea.fundingReceived / idea.fundingGoal) * 100}%` }}
                  />
                </div>
                <div className="text-right text-xs text-gray-500 mt-1">
                  {Math.round((idea.fundingReceived / idea.fundingGoal) * 100)}% funded
                </div>
              </div>

              {/* Engagement Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <Eye className="h-4 w-4 mr-1" />
                    {idea.views}
                  </div>
                  <div className="flex items-center">
                    <Heart className="h-4 w-4 mr-1" />
                    {idea.likes}
                  </div>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 mr-1 text-yellow-400 fill-current" />
                    {idea.rating}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2">
                <button className="btn btn-primary btn-sm flex-1">
                  <DollarSign className="h-4 w-4 mr-1" />
                  Invest
                </button>
                <button className="btn btn-outline btn-sm">
                  <Eye className="h-4 w-4" />
                </button>
                <button className="btn btn-outline btn-sm">
                  <Heart className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredResults.length === 0 && (
        <div className="text-center py-12">
          <Lightbulb className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No ideas found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filter criteria.
          </p>
        </div>
      )}

      {/* Business Idea Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowForm(false)} />
            <div className="relative max-w-4xl w-full">
              <BusinessIdeaForm
                onSuccess={handleFormSuccess}
                onCancel={() => setShowForm(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Business Idea Detail Modal */}
      <BusinessIdeaModal
        idea={selectedIdea}
        isOpen={showModal}
        onClose={handleModalClose}
        onUpdate={() => {
          // Refresh ideas if needed
        }}
      />
    </div>
  )
}

export default BusinessIdeasPage
