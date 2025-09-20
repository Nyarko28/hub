const express = require('express')
const { body, validationResult } = require('express-validator')
const { db } = require('../config/database')
const { authenticateToken, requireAdmin } = require('../middleware/auth')

const router = express.Router()

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query
    const offset = (page - 1) * limit

    let query = db('users')
      .leftJoin('wallets', 'users.id', 'wallets.user_id')
      .select(
        'users.id',
        'users.first_name',
        'users.last_name',
        'users.email',
        'users.role',
        'users.status',
        'users.email_verified',
        'users.created_at',
        'users.last_login',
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
      .orderBy('users.created_at', 'desc')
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
    console.error('Get users error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    })
  }
})

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params
    const currentUser = req.user

    // Users can only view their own profile unless they're admin
    if (currentUser.id !== id && currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const user = await db('users')
      .leftJoin('wallets', 'users.id', 'wallets.user_id')
      .select(
        'users.id',
        'users.first_name',
        'users.last_name',
        'users.email',
        'users.role',
        'users.status',
        'users.email_verified',
        'users.phone',
        'users.bio',
        'users.location',
        'users.website',
        'users.social_links',
        'users.profile_image_url',
        'users.created_at',
        'users.last_login',
        'wallets.balance',
        'wallets.currency'
      )
      .where('users.id', id)
      .first()

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      data: { user }
    })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get user'
    })
  }
})

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private
router.put('/:id', authenticateToken, [
  body('first_name').optional().trim().isLength({ min: 2 }),
  body('last_name').optional().trim().isLength({ min: 2 }),
  body('phone').optional().isMobilePhone(),
  body('bio').optional().trim().isLength({ max: 500 }),
  body('location').optional().trim().isLength({ max: 100 }),
  body('website').optional().isURL(),
  body('status').optional().isIn(['pending', 'active', 'suspended', 'banned'])
], async (req, res) => {
  try {
    const { id } = req.params
    const currentUser = req.user

    // Users can only update their own profile unless they're admin
    if (currentUser.id !== id && currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const allowedFields = ['first_name', 'last_name', 'phone', 'bio', 'location', 'website', 'social_links']
    const updateData = {}

    // Regular users can't update status
    if (currentUser.role === 'admin') {
      allowedFields.push('status')
    }

    // Only update allowed fields
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field]
      }
    })

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields to update'
      })
    }

    // Update user
    const [updatedUser] = await db('users')
      .where({ id })
      .update(updateData)
      .returning(['id', 'first_name', 'last_name', 'email', 'role', 'status', 'phone', 'bio', 'location', 'website', 'social_links', 'profile_image_url', 'updated_at'])

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: updatedUser }
    })
  } catch (error) {
    console.error('Update user error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update user'
    })
  }
})

// @route   DELETE /api/users/:id
// @desc    Delete user (Admin only)
// @access  Private/Admin
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params

    // Prevent admin from deleting themselves
    if (req.user.id === id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      })
    }

    const deletedUser = await db('users')
      .where({ id })
      .del()
      .returning(['id', 'first_name', 'last_name', 'email'])

    if (deletedUser.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    res.json({
      success: true,
      message: 'User deleted successfully',
      data: { user: deletedUser[0] }
    })
  } catch (error) {
    console.error('Delete user error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    })
  }
})

// @route   POST /api/users/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', authenticateToken, async (req, res) => {
  try {
    // This would integrate with file upload service (Cloudinary, AWS S3, etc.)
    // For now, return a placeholder response
    res.json({
      success: true,
      message: 'Avatar upload functionality coming soon',
      data: {
        imageUrl: 'https://via.placeholder.com/150'
      }
    })
  } catch (error) {
    console.error('Upload avatar error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to upload avatar'
    })
  }
})

module.exports = router
