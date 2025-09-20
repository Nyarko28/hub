const express = require('express')
const { body, validationResult } = require('express-validator')
const { db } = require('../config/database')
const { authenticateToken, requireAdmin } = require('../middleware/auth')

const router = express.Router()

// @route   GET /api/business-ideas
// @desc    Get all business ideas
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      status = 'approved', 
      search, 
      sortBy = 'created_at',
      sortOrder = 'desc',
      minFunding,
      maxFunding
    } = req.query

    const offset = (page - 1) * limit

    let query = db('business_ideas')
      .leftJoin('users', 'business_ideas.user_id', 'users.id')
      .leftJoin('wallets', 'business_ideas.user_id', 'wallets.user_id')
      .select(
        'business_ideas.*',
        'users.first_name',
        'users.last_name',
        'users.profile_image_url',
        'wallets.balance'
      )

    // Apply filters
    if (category && category !== 'all') {
      query = query.where('business_ideas.category', category)
    }
    if (status) {
      query = query.where('business_ideas.status', status)
    }
    if (search) {
      query = query.where(function() {
        this.where('business_ideas.title', 'ilike', `%${search}%`)
          .orWhere('business_ideas.description', 'ilike', `%${search}%`)
      })
    }
    if (minFunding) {
      query = query.where('business_ideas.funding_goal', '>=', minFunding)
    }
    if (maxFunding) {
      query = query.where('business_ideas.funding_goal', '<=', maxFunding)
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
    console.error('Get business ideas error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get business ideas'
    })
  }
})

// @route   GET /api/business-ideas/:id
// @desc    Get business idea by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const idea = await db('business_ideas')
      .leftJoin('users', 'business_ideas.user_id', 'users.id')
      .leftJoin('wallets', 'business_ideas.user_id', 'wallets.user_id')
      .select(
        'business_ideas.*',
        'users.first_name',
        'users.last_name',
        'users.profile_image_url',
        'wallets.balance'
      )
      .where('business_ideas.id', id)
      .first()

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    // Increment view count
    await db('business_ideas')
      .where({ id })
      .increment('views', 1)

    res.json({
      success: true,
      data: { idea }
    })
  } catch (error) {
    console.error('Get business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get business idea'
    })
  }
})

// @route   POST /api/business-ideas
// @desc    Create business idea
// @access  Private
router.post('/', authenticateToken, [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be between 5 and 100 characters'),
  body('description').trim().isLength({ min: 50, max: 2000 }).withMessage('Description must be between 50 and 2000 characters'),
  body('funding_goal').isFloat({ min: 1000 }).withMessage('Funding goal must be at least $1,000'),
  body('category').isIn([
    'technology', 'agriculture', 'e-commerce', 'healthcare', 
    'education', 'finance', 'manufacturing', 'services', 
    'food_beverage', 'fashion', 'real_estate', 'transportation', 'other'
  ]).withMessage('Invalid category'),
  body('location').optional().trim().isLength({ max: 100 }),
  body('problem_statement').optional().trim().isLength({ max: 1000 }),
  body('solution').optional().trim().isLength({ max: 1000 }),
  body('target_market').optional().trim().isLength({ max: 1000 }),
  body('business_model').optional().trim().isLength({ max: 1000 })
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const {
      title,
      description,
      funding_goal,
      category,
      location,
      problem_statement,
      solution,
      target_market,
      business_model,
      tags = []
    } = req.body

    const ideaData = {
      user_id: req.user.id,
      title,
      description,
      funding_goal: parseFloat(funding_goal),
      category,
      location,
      problem_statement,
      solution,
      target_market,
      business_model,
      tags: Array.isArray(tags) ? tags : [],
      status: 'pending'
    }

    const [idea] = await db('business_ideas')
      .insert(ideaData)
      .returning('*')

    res.status(201).json({
      success: true,
      message: 'Business idea created successfully',
      data: { idea }
    })
  } catch (error) {
    console.error('Create business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create business idea'
    })
  }
})

// @route   PUT /api/business-ideas/:id
// @desc    Update business idea
// @access  Private
router.put('/:id', authenticateToken, [
  body('title').optional().trim().isLength({ min: 5, max: 100 }),
  body('description').optional().trim().isLength({ min: 50, max: 2000 }),
  body('funding_goal').optional().isFloat({ min: 1000 }),
  body('category').optional().isIn([
    'technology', 'agriculture', 'e-commerce', 'healthcare', 
    'education', 'finance', 'manufacturing', 'services', 
    'food_beverage', 'fashion', 'real_estate', 'transportation', 'other'
  ]),
  body('location').optional().trim().isLength({ max: 100 }),
  body('problem_statement').optional().trim().isLength({ max: 1000 }),
  body('solution').optional().trim().isLength({ max: 1000 }),
  body('target_market').optional().trim().isLength({ max: 1000 }),
  body('business_model').optional().trim().isLength({ max: 1000 })
], async (req, res) => {
  try {
    const { id } = req.params
    const currentUser = req.user

    // Check if idea exists
    const existingIdea = await db('business_ideas').where({ id }).first()
    if (!existingIdea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    // Check if user owns the idea or is admin
    if (existingIdea.user_id !== currentUser.id && currentUser.role !== 'admin') {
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

    const allowedFields = [
      'title', 'description', 'funding_goal', 'category', 'location',
      'problem_statement', 'solution', 'target_market', 'business_model', 'tags'
    ]
    const updateData = {}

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

    // If funding goal is updated, reset funding received
    if (updateData.funding_goal && updateData.funding_goal !== existingIdea.funding_goal) {
      updateData.funding_received = 0
    }

    const [updatedIdea] = await db('business_ideas')
      .where({ id })
      .update(updateData)
      .returning('*')

    res.json({
      success: true,
      message: 'Business idea updated successfully',
      data: { idea: updatedIdea }
    })
  } catch (error) {
    console.error('Update business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update business idea'
    })
  }
})

// @route   DELETE /api/business-ideas/:id
// @desc    Delete business idea
// @access  Private
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params
    const currentUser = req.user

    // Check if idea exists
    const existingIdea = await db('business_ideas').where({ id }).first()
    if (!existingIdea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    // Check if user owns the idea or is admin
    if (existingIdea.user_id !== currentUser.id && currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      })
    }

    await db('business_ideas').where({ id }).del()

    res.json({
      success: true,
      message: 'Business idea deleted successfully'
    })
  } catch (error) {
    console.error('Delete business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete business idea'
    })
  }
})

// @route   POST /api/business-ideas/:id/like
// @desc    Like/unlike business idea
// @access  Private
router.post('/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user.id

    // Check if idea exists
    const idea = await db('business_ideas').where({ id }).first()
    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    // Check if user already liked this idea
    const existingLike = await db('idea_ratings')
      .where({ user_id: userId, business_idea_id: id })
      .first()

    if (existingLike) {
      // Unlike
      await db('idea_ratings').where({ user_id: userId, business_idea_id: id }).del()
      await db('business_ideas').where({ id }).decrement('likes', 1)
      
      res.json({
        success: true,
        message: 'Idea unliked',
        data: { liked: false }
      })
    } else {
      // Like
      await db('idea_ratings').insert({
        user_id: userId,
        business_idea_id: id,
        rating: 5 // Default rating for likes
      })
      await db('business_ideas').where({ id }).increment('likes', 1)
      
      res.json({
        success: true,
        message: 'Idea liked',
        data: { liked: true }
      })
    }
  } catch (error) {
    console.error('Like business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to like business idea'
    })
  }
})

// @route   POST /api/business-ideas/:id/rate
// @desc    Rate business idea
// @access  Private
router.post('/:id/rate', authenticateToken, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const { id } = req.params
    const { rating, comment } = req.body
    const userId = req.user.id

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    // Check if idea exists
    const idea = await db('business_ideas').where({ id }).first()
    if (!idea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    // Check if user already rated this idea
    const existingRating = await db('idea_ratings')
      .where({ user_id: userId, business_idea_id: id })
      .first()

    if (existingRating) {
      // Update existing rating
      await db('idea_ratings')
        .where({ user_id: userId, business_idea_id: id })
        .update({ rating, comment, updated_at: new Date() })
    } else {
      // Create new rating
      await db('idea_ratings').insert({
        user_id: userId,
        business_idea_id: id,
        rating,
        comment
      })
    }

    // Update idea rating statistics
    const ratings = await db('idea_ratings')
      .where({ business_idea_id: id })
      .select('rating')

    const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
    const ratingCount = ratings.length

    await db('business_ideas')
      .where({ id })
      .update({
        rating: avgRating,
        rating_count: ratingCount
      })

    res.json({
      success: true,
      message: 'Idea rated successfully',
      data: { rating, comment }
    })
  } catch (error) {
    console.error('Rate business idea error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to rate business idea'
    })
  }
})

// @route   GET /api/business-ideas/my-ideas
// @desc    Get current user's business ideas
// @access  Private
router.get('/my-ideas', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { page = 1, limit = 10, status } = req.query
    const offset = (page - 1) * limit

    let query = db('business_ideas')
      .where({ user_id: userId })

    if (status) {
      query = query.where({ status })
    }

    // Get total count
    const totalQuery = query.clone().count('* as count').first()
    const total = await totalQuery

    // Get ideas with pagination
    const ideas = await query
      .orderBy('created_at', 'desc')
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
    console.error('Get my ideas error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get your business ideas'
    })
  }
})

module.exports = router
