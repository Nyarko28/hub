import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Award, 
  Star, 
  Trophy, 
  Target, 
  Users, 
  DollarSign,
  Lightbulb,
  Shield,
  CheckCircle
} from 'lucide-react'

const ProfileBadges = ({ userId }) => {
  const [badges, setBadges] = useState([])
  const [showAll, setShowAll] = useState(false)

  // Mock badges data - in real app, this would come from API
  useEffect(() => {
    const mockBadges = [
      {
        id: 1,
        name: 'First Idea',
        description: 'Submitted your first business idea',
        icon: Lightbulb,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-50',
        earned: true,
        earnedAt: '2024-01-15'
      },
      {
        id: 2,
        name: 'Top Investor',
        description: 'Invested in 5+ business ideas',
        icon: DollarSign,
        color: 'text-green-500',
        bgColor: 'bg-green-50',
        earned: true,
        earnedAt: '2024-01-20'
      },
      {
        id: 3,
        name: 'Community Helper',
        description: 'Helped 10+ entrepreneurs',
        icon: Users,
        color: 'text-blue-500',
        bgColor: 'bg-blue-50',
        earned: true,
        earnedAt: '2024-01-18'
      },
      {
        id: 4,
        name: 'Verified User',
        description: 'Completed KYC verification',
        icon: Shield,
        color: 'text-purple-500',
        bgColor: 'bg-purple-50',
        earned: true,
        earnedAt: '2024-01-10'
      },
      {
        id: 5,
        name: 'Goal Achiever',
        description: 'Reached funding goal for your idea',
        icon: Target,
        color: 'text-orange-500',
        bgColor: 'bg-orange-50',
        earned: false,
        progress: 75
      },
      {
        id: 6,
        name: 'Star Performer',
        description: 'Received 5+ positive reviews',
        icon: Star,
        color: 'text-pink-500',
        bgColor: 'bg-pink-50',
        earned: false,
        progress: 60
      },
      {
        id: 7,
        name: 'Champion',
        description: 'Top 10% of platform users',
        icon: Trophy,
        color: 'text-red-500',
        bgColor: 'bg-red-50',
        earned: false,
        progress: 40
      }
    ]
    setBadges(mockBadges)
  }, [userId])

  const earnedBadges = badges.filter(badge => badge.earned)
  const availableBadges = badges.filter(badge => !badge.earned)
  const displayedBadges = showAll ? badges : earnedBadges

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500'
    if (progress >= 60) return 'bg-yellow-500'
    if (progress >= 40) return 'bg-orange-500'
    return 'bg-gray-300'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Achievement Badges</h3>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">
            {earnedBadges.length} of {badges.length} earned
          </span>
          {availableBadges.length > 0 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-sm text-primary-600 hover:text-primary-800"
            >
              {showAll ? 'Show Earned Only' : 'Show All'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedBadges.map((badge) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
              badge.earned 
                ? 'border-green-200 bg-green-50' 
                : 'border-gray-200 bg-gray-50'
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className={`p-2 rounded-lg ${badge.bgColor}`}>
                <badge.icon className={`h-5 w-5 ${badge.color}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-medium text-gray-900">
                    {badge.name}
                  </h4>
                  {badge.earned && (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  )}
                </div>
                
                <p className="text-xs text-gray-600 mt-1">
                  {badge.description}
                </p>
                
                {badge.earned && badge.earnedAt && (
                  <p className="text-xs text-green-600 mt-1">
                    Earned on {new Date(badge.earnedAt).toLocaleDateString()}
                  </p>
                )}
                
                {!badge.earned && badge.progress && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{badge.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(badge.progress)}`}
                        style={{ width: `${badge.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {earnedBadges.length === 0 && (
        <div className="text-center py-8">
          <Award className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No badges earned yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Start using the platform to earn your first badge!
          </p>
        </div>
      )}
    </div>
  )
}

export default ProfileBadges