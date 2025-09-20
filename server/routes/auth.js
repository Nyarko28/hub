const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const { db } = require('../config/database')
const { authenticateToken } = require('../middleware/auth')
const { sendEmail } = require('../utils/email')
const { generateToken, generateRefreshToken } = require('../utils/tokens')
const passport = require('passport')
const router = express.Router()

// --- Social Auth: Google ---
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }))
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: process.env.CLIENT_URL + '/login?error=social' }), (req, res) => {
  // Successful authentication, issue JWT and redirect to frontend with token
  const token = generateToken({ userId: req.user.id, role: req.user.role })
  const refreshToken = generateRefreshToken({ userId: req.user.id })
  res.redirect(`${process.env.CLIENT_URL}/social-success?token=${token}&refreshToken=${refreshToken}`)
})

// --- Social Auth: Facebook ---
router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }))
router.get('/facebook/callback', passport.authenticate('facebook', { session: false, failureRedirect: process.env.CLIENT_URL + '/login?error=social' }), (req, res) => {
  const token = generateToken({ userId: req.user.id, role: req.user.role })
  const refreshToken = generateRefreshToken({ userId: req.user.id })
  res.redirect(`${process.env.CLIENT_URL}/social-success?token=${token}&refreshToken=${refreshToken}`)
})


// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', [
  body('first_name').trim().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
  body('last_name').trim().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['entrepreneur', 'investor', 'volunteer']).withMessage('Invalid role selected')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const { first_name, last_name, email, password, role, phone } = req.body

    // Check if user already exists
    const existingUser = await db('users').where({ email }).first()
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      })
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Generate email verification token
    const emailVerificationToken = generateToken({ email }, '1h')
    const emailVerificationExpires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    // Create user
    const [user] = await db('users').insert({
      first_name,
      last_name,
      email,
      password_hash: passwordHash,
      role,
      phone,
      email_verification_token: emailVerificationToken,
      email_verification_expires: emailVerificationExpires,
      status: 'pending'
    }).returning(['id', 'first_name', 'last_name', 'email', 'role', 'status', 'created_at'])

    // Create wallet for user
    await db('wallets').insert({
      user_id: user.id,
      balance: 0,
      currency: 'USD'
    })

    // Send verification email
    try {
      await sendEmail({
        to: email,
        subject: 'Verify Your Email - Business Startup Hub',
        template: 'email-verification',
        data: {
          firstName: first_name,
          verificationLink: `${process.env.CLIENT_URL}/verify-email?token=${emailVerificationToken}`
        }
      })
    } catch (emailError) {
      console.error('Email sending failed:', emailError)
      // Don't fail registration if email fails
    }

    // Generate JWT token
    const token = generateToken({ userId: user.id, role: user.role })
    const refreshToken = generateRefreshToken({ userId: user.id })

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please check your email to verify your account.',
      data: {
        user,
        token,
        refreshToken
      }
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    })
  }
})

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const { email, password } = req.body

    // Find user
    const user = await db('users').where({ email }).first()
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      })
    }

    // Check if email is verified
    if (!user.email_verified) {
      return res.status(401).json({
        success: false,
        message: 'Please verify your email before logging in'
      })
    }

    // Check if account is active
    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'Account is not active'
      })
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      })
    }

    // Update last login
    await db('users')
      .where({ id: user.id })
      .update({ last_login: new Date() })

    // Generate tokens
    const token = generateToken({ userId: user.id, role: user.role })
    const refreshToken = generateRefreshToken({ userId: user.id })

    // Remove sensitive data
    const { password_hash, email_verification_token, password_reset_token, two_factor_secret, ...userData } = user

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userData,
        token,
        refreshToken
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({
      success: false,
      message: 'Login failed'
    })
  }
})

// @route   POST /api/auth/verify-email
// @desc    Verify user email
// @access  Public
router.post('/verify-email', [
  body('token').notEmpty().withMessage('Verification token is required')
], async (req, res) => {
  try {
    const { token } = req.body

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // Find user with this token
    const user = await db('users')
      .where('email_verification_token', token)
      .andWhere('email_verification_expires', '>', new Date())
      .first()

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      })
    }

    // Update user
    await db('users')
      .where({ id: user.id })
      .update({
        email_verified: true,
        status: 'active',
        email_verification_token: null,
        email_verification_expires: null
      })

    res.json({
      success: true,
      message: 'Email verified successfully'
    })
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token'
      })
    }

    console.error('Email verification error:', error)
    res.status(500).json({
      success: false,
      message: 'Email verification failed'
    })
  }
})

// @route   POST /api/auth/resend-verification
// @desc    Resend email verification
// @access  Private
router.post('/resend-verification', authenticateToken, async (req, res) => {
  try {
    const user = req.user

    if (user.email_verified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified'
      })
    }

    // Generate new verification token
    const emailVerificationToken = generateToken({ email: user.email }, '1h')
    const emailVerificationExpires = new Date(Date.now() + 60 * 60 * 1000)

    // Update user
    await db('users')
      .where({ id: user.id })
      .update({
        email_verification_token: emailVerificationToken,
        email_verification_expires: emailVerificationExpires
      })

    // Send verification email
    try {
      await sendEmail({
        to: user.email,
        subject: 'Verify Your Email - Business Startup Hub',
        template: 'email-verification',
        data: {
          firstName: user.first_name,
          verificationLink: `${process.env.CLIENT_URL}/verify-email?token=${emailVerificationToken}`
        }
      })
    } catch (emailError) {
      console.error('Email sending failed:', emailError)
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email'
      })
    }

    res.json({
      success: true,
      message: 'Verification email sent successfully'
    })
  } catch (error) {
    console.error('Resend verification error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to resend verification email'
    })
  }
})

// @route   GET /api/auth/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = req.user

    // Get user with wallet info
    const userWithWallet = await db('users')
      .leftJoin('wallets', 'users.id', 'wallets.user_id')
      .select(
        'users.*',
        'wallets.balance',
        'wallets.currency'
      )
      .where('users.id', user.id)
      .first()

    // Remove sensitive data
    const { password_hash, email_verification_token, password_reset_token, two_factor_secret, ...userData } = userWithWallet

    res.json({
      success: true,
      data: { user: userData }
    })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get profile'
    })
  }
})

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authenticateToken, [
  body('first_name').optional().trim().isLength({ min: 2 }),
  body('last_name').optional().trim().isLength({ min: 2 }),
  body('phone').optional().isMobilePhone(),
  body('bio').optional().trim().isLength({ max: 500 }),
  body('location').optional().trim().isLength({ max: 100 }),
  body('website').optional().isURL()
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

    const userId = req.user.id
    const allowedFields = ['first_name', 'last_name', 'phone', 'bio', 'location', 'website', 'social_links']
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

    // Update user
    const [updatedUser] = await db('users')
      .where({ id: userId })
      .update(updateData)
      .returning(['id', 'first_name', 'last_name', 'email', 'phone', 'bio', 'location', 'website', 'social_links', 'role', 'status', 'updated_at'])

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: updatedUser }
    })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    })
  }
})

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email')
], async (req, res) => {
  try {
    const { email } = req.body

    const user = await db('users').where({ email }).first()
    if (!user) {
      // Don't reveal if user exists or not
      return res.json({
        success: true,
        message: 'If an account with that email exists, we have sent a password reset link.'
      })
    }

    // Generate reset token
    const resetToken = generateToken({ userId: user.id }, '1h')
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000)

    // Update user
    await db('users')
      .where({ id: user.id })
      .update({
        password_reset_token: resetToken,
        password_reset_expires: resetExpires
      })

    // Send reset email
    try {
      await sendEmail({
        to: email,
        subject: 'Password Reset - Business Startup Hub',
        template: 'password-reset',
        data: {
          firstName: user.first_name,
          resetLink: `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`
        }
      })
    } catch (emailError) {
      console.error('Email sending failed:', emailError)
      return res.status(500).json({
        success: false,
        message: 'Failed to send password reset email'
      })
    }

    res.json({
      success: true,
      message: 'If an account with that email exists, we have sent a password reset link.'
    })
  } catch (error) {
    console.error('Forgot password error:', error)
    res.status(500).json({
      success: false,
      message: 'Password reset failed'
    })
  }
})

// @route   POST /api/auth/reset-password
// @desc    Reset password
// @access  Public
router.post('/reset-password', [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
], async (req, res) => {
  try {
    const { token, password } = req.body

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Find user with this token
    const user = await db('users')
      .where('password_reset_token', token)
      .andWhere('password_reset_expires', '>', new Date())
      .first()

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      })
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Update user
    await db('users')
      .where({ id: user.id })
      .update({
        password_hash: passwordHash,
        password_reset_token: null,
        password_reset_expires: null
      })

    res.json({
      success: true,
      message: 'Password reset successfully'
    })
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      })
    }

    console.error('Reset password error:', error)
    res.status(500).json({
      success: false,
      message: 'Password reset failed'
    })
  }
})

module.exports = router
