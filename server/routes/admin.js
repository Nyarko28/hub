const express = require('express')
const { body, validationResult } = require('express-validator')
const { db } = require('../config/database')
const { authenticateToken, requireAdmin } = require('../middleware/auth')

const router = express.Router()

// All admin routes require authentication and admin role
router.use(authenticateToken, requireAdmin)

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/dashboard', async (req, res) => {
  try {
    // Get user statistics
    const totalUsers = await db('users').count('* as count').first()
    const activeUsers = await db('users').where({ status: 'active' }).count('* as count').first()
    const pendingUsers = await db('users').where({ status: 'pending' }).count('* as count').first()

    // Get business idea statistics
    const totalIdeas = await db('business_ideas').count('* as count').first()
    const approvedIdeas = await db('business_ideas').where({ status: 'approved' }).count('* as count').first()
    const pendingIdeas = await db('business_ideas').where({ status: 'pending' }).count('* as count').first()

    // Get funding statistics
    const totalFunding = await db('business_ideas').sum('funding_received as total').first()
    const totalGoal = await db('business_ideas').sum('funding_goal as total').first()

    // Get transaction statistics
    const totalTransactions = await db('transactions').count('* as count').first()
    const completedTransactions = await db('transactions').where({ status: 'completed' }).count('* as count').first()

    // Get recent activities
    const recentUsers = await db('users')
      .select('id', 'first_name', 'last_name', 'email', 'role', 'created_at')
      .orderBy('created_at', 'desc')
      .limit(5)

    const recentIdeas = await db('business_ideas')
      .leftJoin('users', 'business_ideas.user_id', 'users.id')
      .select(
        'business_ideas.id',
        'business_ideas.title',
        'business_ideas.status',
        'business_ideas.created_at',
        'users.first_name',
        'users.last_name'
      )
      .orderBy('business_ideas.created_at', 'desc')
      .limit(5)

    const recentTransactions = await db('transactions')
      .leftJoin('wallets as from_wallet', 'transactions.from_wallet_id', 'from_wallet.id')
      .leftJoin('wallets as to_wallet', 'transactions.to_wallet_id', 'to_wallet.id')
      .leftJoin('users as from_user', 'from_wallet.user_id', 'from_user.id')
      .leftJoin('users as to_user', 'to_wallet.user_id', 'to_user.id')
      .select(
        'transactions.id',
        'transactions.amount',
        'transactions.type',
        'transactions.status',
        'transactions.created_at',
        'from_user.first_name as from_first_name',
        'from_user.last_name as from_last_name',
        'to_user.first_name as to_first_name',
        'to_user.last_name as to_last_name'
      )
      .orderBy('transactions.created_at', 'desc')
      .limit(5)

    res.json({
      success: true,
      data: {
        stats: {
          users: {
            total: parseInt(totalUsers.count),
            active: parseInt(activeUsers.count),
            pending: parseInt(pendingUsers.count)
          },
          ideas: {
            total: parseInt(totalIdeas.count),
            approved: parseInt(approvedIdeas.count),
            pending: parseInt(pendingIdeas.count)
          },
          funding: {
            totalReceived: parseFloat(totalFunding.total || 0),
            totalGoal: parseFloat(totalGoal.total || 0),
            percentage: totalGoal.total > 0 ? 
              ((totalFunding.total / totalGoal.total) * 100).toFixed(2) : 0
          },
          transactions: {
            total: parseInt(totalTransactions.count),
            completed: parseInt(completedTransactions.count)
          }
        },
        recent: {
          users: recentUsers,
          ideas: recentIdeas,
          transactions: recentTransactions
        }
      }
    })
  } catch (error) {
    console.error('Get admin dashboard error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data'
    })
  }
})

// @route   GET /api/admin/users
// @desc    Get all users with admin filters
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      role, 
      status, 
      search, 
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query

    const offset = (page - 1) * limit

    let query = db('users')
      .leftJoin('wallets', 'users.id', 'wallets.user_id')
      .select(
        'users.*',
        'wallets.balance'
      )

    // Apply filters
    if (role) {
      query = query.where('users.role', role)
    }
    if (status) {
      query = query.where('users.status', status)
    }
    if (search) {
      query = query.where(function() {
        this.where('users.first_name', 'ilike', `%${search}%`)
          .orWhere('users.last_name', 'ilike', `%${search}%`)
          .orWhere('users.email', 'ilike', `%${search}%`)
      })
    }

    // Get total count
    const totalQuery = query.clone().count('* as count').first()
    const total = await totalQuery

    // Get users with pagination
    const users = await query
      .orderBy(`users.${sortBy}`, sortOrder)
      .limit(limit)
      .offset(offset)

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(total.count),
          pages: Math.ceil(total.count / limit)
        }
      }
    })
  } catch (error) {
    console.error('Get admin users error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    })
  }
})

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status
// @access  Private/Admin
router.put('/users/:id/status', [
  body('status').isIn(['pending', 'active', 'suspended', 'banned']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    // Prevent admin from changing their own status
    if (req.user.id === id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot change your own status'
      })
    }

    const [updatedUser] = await db('users')
      .where({ id })
      .update({ status })
      .returning(['id', 'first_name', 'last_name', 'email', 'status', 'updated_at'])

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      message: 'User status updated successfully',
      data: { user: updatedUser }
    })
  } catch (error) {
    console.error('Update user status error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    })
  }
})

// @route   GET /api/admin/ideas
// @desc    Get all business ideas with admin filters
// @access  Private/Admin
router.get('/ideas', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      category, 
      search,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query

    const offset = (page - 1) * limit

    let query = db('business_ideas')
      .leftJoin('users', 'business_ideas.user_id', 'users.id')
      .select(
        'business_ideas.*',
        'users.first_name',
        'users.last_name',
        'users.email'
      )

    // Apply filters
    if (status) {
      query = query.where('business_ideas.status', status)
    }
    if (category) {
      query = query.where('business_ideas.category', category)
    }
    if (search) {
      query = query.where(function() {
        this.where('business_ideas.title', 'ilike', `%${search}%`)
          .orWhere('business_ideas.description', 'ilike', `%${search}%`)
          .orWhere('users.first_name', 'ilike', `%${search}%`)
          .orWhere('users.last_name', 'ilike', `%${search}%`)
      })
    }

    // Get total count
    const totalQuery = query.clone().count('* as count').first()
    const total = await totalQuery

    // Get ideas with pagination
    const ideas = await query
      .orderBy(`business_ideas.${sortBy}`, sortOrder)
      .limit(limit)
      .offset(offset)

    res.json({
      success: true,
      data: {
        ideas,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(total.count),
          pages: Math.ceil(total.count / limit)
        }
      }
    })
  } catch (error) {
    console.error('Get admin ideas error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get business ideas'
    })
  }
})

// @route   PUT /api/admin/ideas/:id/approve
// @desc    Approve business idea
// @access  Private/Admin
router.put('/ideas/:id/approve', async (req, res) => {
  try {
    const { id } = req.params

    const [updatedIdea] = await db('business_ideas')
      .where({ id })
      .update({ 
        status: 'approved',
        approved_at: new Date(),
        approved_by: req.user.id
      })
      .returning('*')

    if (!updatedIdea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    res.json({
      success: true,
      message: 'Business idea approved successfully',
      data: { idea: updatedIdea }
    })
  } catch (error) {
    console.error('Approve business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to approve business idea'
    })
  }
})

// @route   PUT /api/admin/ideas/:id/reject
// @desc    Reject business idea
// @access  Private/Admin
router.put('/ideas/:id/reject', [
  body('reason').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const { id } = req.params
    const { reason } = req.body

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const [updatedIdea] = await db('business_ideas')
      .where({ id })
      .update({ 
        status: 'rejected',
        admin_notes: reason
      })
      .returning('*')

    if (!updatedIdea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    res.json({
      success: true,
      message: 'Business idea rejected successfully',
      data: { idea: updatedIdea }
    })
  } catch (error) {
    console.error('Reject business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to reject business idea'
    })
  }
})

// @route   GET /api/admin/transactions
// @desc    Get all transactions
// @access  Private/Admin
router.get('/transactions', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      type, 
      status,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query

    const offset = (page - 1) * limit

    let query = db('transactions')
      .leftJoin('wallets as from_wallet', 'transactions.from_wallet_id', 'from_wallet.id')
      .leftJoin('wallets as to_wallet', 'transactions.to_wallet_id', 'to_wallet.id')
      .leftJoin('users as from_user', 'from_wallet.user_id', 'from_user.id')
      .leftJoin('users as to_user', 'to_wallet.user_id', 'to_user.id')
      .select(
        'transactions.*',
        'from_user.first_name as from_first_name',
        'from_user.last_name as from_last_name',
        'from_user.email as from_email',
        'to_user.first_name as to_first_name',
        'to_user.last_name as to_last_name',
        'to_user.email as to_email'
      )

    // Apply filters
    if (type) {
      query = query.where('transactions.type', type)
    }
    if (status) {
      query = query.where('transactions.status', status)
    }

    // Get total count
    const totalQuery = query.clone().count('* as count').first()
    const total = await totalQuery

    // Get transactions with pagination
    const transactions = await query
      .orderBy(`transactions.${sortBy}`, sortOrder)
      .limit(limit)
      .offset(offset)

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(total.count),
          pages: Math.ceil(total.count / limit)
        }
      }
    })
  } catch (error) {
    console.error('Get admin transactions error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get transactions'
    })
  }
})

// @route   GET /api/admin/reports
// @desc    Get platform reports
// @access  Private/Admin
router.get('/reports', async (req, res) => {
  try {
    const { period = '30d' } = req.query

    // Calculate date range based on period
    let startDate = new Date()
    switch (period) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(startDate.getDate() - 30)
        break
      case '90d':
        startDate.setDate(startDate.getDate() - 90)
        break
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1)
        break
      default:
        startDate.setDate(startDate.getDate() - 30)
    }

    // Get user registrations over time
    const userRegistrations = await db('users')
      .select(db.raw('DATE(created_at) as date'))
      .count('* as count')
      .where('created_at', '>=', startDate)
      .groupBy(db.raw('DATE(created_at)'))
      .orderBy('date')

    // Get business idea submissions over time
    const ideaSubmissions = await db('business_ideas')
      .select(db.raw('DATE(created_at) as date'))
      .count('* as count')
      .where('created_at', '>=', startDate)
      .groupBy(db.raw('DATE(created_at)'))
      .orderBy('date')

    // Get funding over time
    const fundingData = await db('transactions')
      .select(db.raw('DATE(created_at) as date'))
      .sum('amount as total')
      .where('type', 'investment')
      .where('status', 'completed')
      .where('created_at', '>=', startDate)
      .groupBy(db.raw('DATE(created_at)'))
      .orderBy('date')

    // Get category distribution
    const categoryDistribution = await db('business_ideas')
      .select('category')
      .count('* as count')
      .where('created_at', '>=', startDate)
      .groupBy('category')
      .orderBy('count', 'desc')

    res.json({
      success: true,
      data: {
        period,
        userRegistrations,
        ideaSubmissions,
        fundingData,
        categoryDistribution
      }
    })
  } catch (error) {
    console.error('Get admin reports error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get reports'
    })
  }
})

module.exports = router
