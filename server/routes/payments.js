const express = require('express')
const { body, validationResult } = require('express-validator')
const { db } = require('../config/database')
const { authenticateToken } = require('../middleware/auth')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const paystackService = require('../services/paystackService')

const router = express.Router()

// @route   GET /api/payments/wallet
// @desc    Get user wallet
// @access  Private
router.get('/wallet', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id

    const wallet = await db('wallets')
      .where({ user_id: userId })
      .first()

    if (!wallet) {
      // Create wallet if it doesn't exist
      const [newWallet] = await db('wallets').insert({
        user_id: userId,
        balance: 0,
        currency: 'USD'
      }).returning('*')

      return res.json({
        success: true,
        data: { wallet: newWallet }
      })
    }

    res.json({
      success: true,
      data: { wallet }
    })
  } catch (error) {
    console.error('Get wallet error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get wallet'
    })
  }
})

// @route   GET /api/payments/transactions
// @desc    Get user transactions
// @access  Private
router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id
    const { page = 1, limit = 10, type, status } = req.query
    const offset = (page - 1) * limit

    // Get user's wallet
    const wallet = await db('wallets').where({ user_id: userId }).first()
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      })
    }

    let query = db('transactions')
      .where(function() {
        this.where('from_wallet_id', wallet.id)
          .orWhere('to_wallet_id', wallet.id)
      })
      .orderBy('created_at', 'desc')

    // Apply filters
    if (type) {
      query = query.where('type', type)
    }
    if (status) {
      query = query.where('status', status)
    }

    // Get total count
    const totalQuery = query.clone().count('* as count').first()
    const total = await totalQuery

    // Get transactions with pagination
    const transactions = await query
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
    console.error('Get transactions error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get transactions'
    })
  }
})

// @route   POST /api/payments/create-intent
// @desc    Create payment intent for funding
// @access  Private
router.post('/create-intent', authenticateToken, [
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be at least $1'),
  body('business_idea_id').isUUID().withMessage('Valid business idea ID required'),
  body('currency').optional().isIn(['usd', 'eur', 'gbp']).withMessage('Invalid currency')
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

    const { amount, business_idea_id, currency = 'usd' } = req.body
    const userId = req.user.id

    // Check if business idea exists
    const businessIdea = await db('business_ideas')
      .where({ id: business_idea_id })
      .first()

    if (!businessIdea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    // Check if idea is approved
    if (business_idea.status !== 'approved') {
      return res.status(400).json({
        success: false,
        message: 'Cannot invest in unapproved business idea'
      })
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency,
      metadata: {
        userId: userId,
        businessIdeaId: business_idea_id,
        type: 'investment'
      }
    })

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      }
    })
  } catch (error) {
    console.error('Create payment intent error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent'
    })
  }
})

// @route   POST /api/payments/confirm
// @desc    Confirm payment and process investment
// @access  Private
router.post('/confirm', authenticateToken, [
  body('paymentIntentId').notEmpty().withMessage('Payment intent ID is required')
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

    const { paymentIntentId } = req.body
    const userId = req.user.id

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Payment not completed'
      })
    }

    // Check if transaction already exists
    const existingTransaction = await db('transactions')
      .where({ stripe_payment_intent_id: paymentIntentId })
      .first()

    if (existingTransaction) {
      return res.status(400).json({
        success: false,
        message: 'Transaction already processed'
      })
    }

    const businessIdeaId = paymentIntent.metadata.businessIdeaId
    const amount = paymentIntent.amount / 100 // Convert from cents

    // Get wallets
    const investorWallet = await db('wallets').where({ user_id: userId }).first()
    const entrepreneurWallet = await db('wallets')
      .join('business_ideas', 'wallets.user_id', 'business_ideas.user_id')
      .where('business_ideas.id', businessIdeaId)
      .select('wallets.*')
      .first()

    if (!investorWallet || !entrepreneurWallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      })
    }

    // Start transaction
    const trx = await db.transaction()

    try {
      // Create transaction record
      const [transaction] = await trx('transactions').insert({
        from_wallet_id: investorWallet.id,
        to_wallet_id: entrepreneurWallet.id,
        amount: amount,
        currency: 'USD',
        type: 'investment',
        status: 'completed',
        stripe_payment_intent_id: paymentIntentId,
        description: `Investment in business idea: ${businessIdeaId}`,
        processed_at: new Date()
      }).returning('*')

      // Update entrepreneur wallet balance
      await trx('wallets')
        .where({ id: entrepreneurWallet.id })
        .increment('balance', amount)

      // Update business idea funding
      await trx('business_ideas')
        .where({ id: businessIdeaId })
        .increment('funding_received', amount)

      // Create investment record
      await trx('idea_investments').insert({
        investor_id: userId,
        business_idea_id: businessIdeaId,
        transaction_id: transaction.id,
        amount: amount,
        is_anonymous: false
      })

      await trx.commit()

      res.json({
        success: true,
        message: 'Investment processed successfully',
        data: { transaction }
      })
    } catch (error) {
      await trx.rollback()
      throw error
    }
  } catch (error) {
    console.error('Confirm payment error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment'
    })
  }
})

// @route   POST /api/payments/withdraw
// @desc    Withdraw funds from wallet
// @access  Private
router.post('/withdraw', authenticateToken, [
  body('amount').isFloat({ min: 10 }).withMessage('Minimum withdrawal amount is $10'),
  body('accountDetails').isObject().withMessage('Account details are required')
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

    const { amount, accountDetails } = req.body
    const userId = req.user.id

    // Get user's wallet
    const wallet = await db('wallets').where({ user_id: userId }).first()
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      })
    }

    // Check if user has sufficient balance
    if (wallet.balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      })
    }

    // Create withdrawal transaction
    const [transaction] = await db('transactions').insert({
      from_wallet_id: wallet.id,
      amount: amount,
      currency: 'USD',
      type: 'withdrawal',
      status: 'pending',
      description: 'Withdrawal request',
      metadata: { accountDetails }
    }).returning('*')

    // Update wallet balance (reserve the amount)
    await db('wallets')
      .where({ id: wallet.id })
      .decrement('balance', amount)

    // In a real implementation, you would integrate with a payout service
    // like Stripe Connect or Flutterwave Payouts here

    res.json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      data: { transaction }
    })
  } catch (error) {
    console.error('Withdraw funds error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to process withdrawal'
    })
  }
})

// @route   GET /api/payments/methods
// @desc    Get user payment methods
// @access  Private
router.get('/methods', authenticateToken, async (req, res) => {
  try {
    // This would integrate with Stripe to get saved payment methods
    // For now, return empty array
    res.json({
      success: true,
      data: { paymentMethods: [] }
    })
  } catch (error) {
    console.error('Get payment methods error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get payment methods'
    })
  }
})

// @route   POST /api/payments/methods
// @desc    Add payment method
// @access  Private
router.post('/methods', authenticateToken, async (req, res) => {
  try {
    // This would integrate with Stripe to save payment methods
    res.json({
      success: true,
      message: 'Payment method functionality coming soon'
    })
  } catch (error) {
    console.error('Add payment method error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to add payment method'
    })
  }
})

// @route   DELETE /api/payments/methods/:id
// @desc    Remove payment method
// @access  Private
router.delete('/methods/:id', authenticateToken, async (req, res) => {
  try {
    // This would integrate with Stripe to remove payment methods
    res.json({
      success: true,
      message: 'Payment method removed successfully'
    })
  } catch (error) {
    console.error('Remove payment method error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to remove payment method'
    })
  }
})

// @route   POST /api/payments/paystack/initialize
// @desc    Initialize Paystack payment
// @access  Private
router.post('/paystack/initialize', authenticateToken, [
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be at least $1'),
  body('business_idea_id').isUUID().withMessage('Valid business idea ID required'),
  body('email').isEmail().withMessage('Valid email required')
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

    const { amount, business_idea_id, email } = req.body
    const userId = req.user.id

    // Check if business idea exists
    const businessIdea = await db('business_ideas')
      .where({ id: business_idea_id })
      .first()

    if (!businessIdea) {
      return res.status(404).json({
        success: false,
        message: 'Business idea not found'
      })
    }

    // Generate reference
    const reference = paystackService.generateReference()

    // Initialize Paystack transaction
    const result = await paystackService.initializeTransaction({
      email,
      amount: parseFloat(amount),
      reference,
      callback_url: `${process.env.CLIENT_URL}/payment/callback?reference=${reference}`,
      metadata: {
        userId,
        businessIdeaId: business_idea_id,
        type: 'investment'
      }
    })

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      })
    }

    res.json({
      success: true,
      data: {
        authorization_url: result.data.authorization_url,
        access_code: result.data.access_code,
        reference: result.data.reference
      }
    })
  } catch (error) {
    console.error('Paystack initialization error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to initialize Paystack payment'
    })
  }
})

// @route   POST /api/payments/paystack/verify
// @desc    Verify Paystack payment
// @access  Private
router.post('/paystack/verify', authenticateToken, [
  body('reference').notEmpty().withMessage('Reference is required')
], async (req, res) => {
  try {
    const { reference } = req.body

    // Verify transaction with Paystack
    const result = await paystackService.verifyTransaction(reference)

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      })
    }

    const { amount, metadata } = result.data
    const { userId, businessIdeaId } = metadata

    // Check if transaction already exists
    const existingTransaction = await db('transactions')
      .where({ paystack_reference: reference })
      .first()

    if (existingTransaction) {
      return res.status(400).json({
        success: false,
        message: 'Transaction already processed'
      })
    }

    // Get wallets
    const investorWallet = await db('wallets').where({ user_id: userId }).first()
    const entrepreneurWallet = await db('wallets')
      .join('business_ideas', 'wallets.user_id', 'business_ideas.user_id')
      .where('business_ideas.id', businessIdeaId)
      .select('wallets.*')
      .first()

    if (!investorWallet || !entrepreneurWallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      })
    }

    // Start transaction
    const trx = await db.transaction()

    try {
      // Create transaction record
      const [transaction] = await trx('transactions').insert({
        from_wallet_id: investorWallet.id,
        to_wallet_id: entrepreneurWallet.id,
        amount: amount,
        currency: 'NGN',
        type: 'investment',
        status: 'completed',
        paystack_reference: reference,
        description: `Paystack investment in business idea: ${businessIdeaId}`,
        processed_at: new Date()
      }).returning('*')

      // Update entrepreneur wallet balance
      await trx('wallets')
        .where({ id: entrepreneurWallet.id })
        .increment('balance', amount)

      // Update business idea funding
      await trx('business_ideas')
        .where({ id: businessIdeaId })
        .increment('funding_received', amount)

      // Create investment record
      await trx('idea_investments').insert({
        investor_id: userId,
        business_idea_id: businessIdeaId,
        transaction_id: transaction.id,
        amount: amount,
        is_anonymous: false
      })

      await trx.commit()

      res.json({
        success: true,
        message: 'Payment verified and processed successfully',
        data: { transaction }
      })
    } catch (error) {
      await trx.rollback()
      throw error
    }
  } catch (error) {
    console.error('Paystack verification error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to verify Paystack payment'
    })
  }
})

// @route   GET /api/payments/paystack/banks
// @desc    Get list of banks for transfers
// @access  Private
router.get('/paystack/banks', authenticateToken, async (req, res) => {
  try {
    const { country = 'NG' } = req.query

    const result = await paystackService.getBanks(country)

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      })
    }

    res.json({
      success: true,
      data: result.data
    })
  } catch (error) {
    console.error('Get banks error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get banks list'
    })
  }
})

// @route   POST /api/payments/paystack/transfer
// @desc    Create transfer recipient and initiate transfer
// @access  Private
router.post('/paystack/transfer', authenticateToken, [
  body('account_number').notEmpty().withMessage('Account number is required'),
  body('bank_code').notEmpty().withMessage('Bank code is required'),
  body('account_name').notEmpty().withMessage('Account name is required'),
  body('amount').isFloat({ min: 100 }).withMessage('Minimum transfer amount is ₦100')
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

    const { account_number, bank_code, account_name, amount } = req.body
    const userId = req.user.id

    // Get user's wallet
    const wallet = await db('wallets').where({ user_id: userId }).first()
    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet not found'
      })
    }

    // Check if user has sufficient balance
    if (wallet.balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      })
    }

    // Create transfer recipient
    const recipientResult = await paystackService.createTransferRecipient({
      type: 'nuban',
      name: account_name,
      account_number,
      bank_code,
      currency: 'NGN'
    })

    if (!recipientResult.success) {
      return res.status(400).json({
        success: false,
        message: recipientResult.message
      })
    }

    // Generate transfer reference
    const transferReference = paystackService.generateReference('TRF')

    // Initiate transfer
    const transferResult = await paystackService.initiateTransfer({
      source: 'balance',
      amount: parseFloat(amount),
      recipient: recipientResult.data.recipient_code,
      reason: 'Withdrawal from Business Startup Hub',
      reference: transferReference
    })

    if (!transferResult.success) {
      return res.status(400).json({
        success: false,
        message: transferResult.message
      })
    }

    // Create withdrawal transaction
    const [transaction] = await db('transactions').insert({
      from_wallet_id: wallet.id,
      amount: amount,
      currency: 'NGN',
      type: 'withdrawal',
      status: 'pending',
      paystack_reference: transferReference,
      description: `Paystack transfer to ${account_name}`,
      metadata: {
        account_number,
        bank_code,
        account_name,
        recipient_code: recipientResult.data.recipient_code
      }
    }).returning('*')

    // Update wallet balance
    await db('wallets')
      .where({ id: wallet.id })
      .decrement('balance', amount)

    res.json({
      success: true,
      message: 'Transfer initiated successfully',
      data: { transaction }
    })
  } catch (error) {
    console.error('Paystack transfer error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to initiate transfer'
    })
  }
})

// @route   POST /api/payments/paystack/webhook
// @desc    Handle Paystack webhook events
// @access  Public
router.post('/paystack/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-paystack-signature']
    const payload = req.body

    // Validate webhook signature
    const isValid = paystackService.validateWebhookSignature(
      payload,
      signature,
      process.env.PAYSTACK_WEBHOOK_SECRET
    )

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook signature'
      })
    }

    const event = JSON.parse(payload)

    // Handle different webhook events
    switch (event.event) {
      case 'charge.success':
        // Handle successful payment
        console.log('Payment successful:', event.data.reference)
        break
      
      case 'transfer.success':
        // Handle successful transfer
        console.log('Transfer successful:', event.data.reference)
        break
      
      case 'transfer.failed':
        // Handle failed transfer
        console.log('Transfer failed:', event.data.reference)
        break
      
      default:
        console.log('Unhandled webhook event:', event.event)
    }

    res.json({ success: true })
  } catch (error) {
    console.error('Paystack webhook error:', error)
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    })
  }
})

module.exports = router
