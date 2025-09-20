const paystack = require('paystack')(process.env.PAYSTACK_SECRET_KEY)

class PaystackService {
  // Initialize transaction
  async initializeTransaction(data) {
    try {
      const { email, amount, reference, callback_url, metadata = {} } = data

      const response = await paystack.transaction.initialize({
        email,
        amount: Math.round(amount * 100), // Convert to kobo (Paystack uses kobo)
        reference,
        callback_url,
        metadata: {
          ...metadata,
          platform: 'Business Startup Hub',
          timestamp: new Date().toISOString()
        }
      })

      return {
        success: true,
        data: {
          authorization_url: response.data.authorization_url,
          access_code: response.data.access_code,
          reference: response.data.reference
        }
      }
    } catch (error) {
      console.error('Paystack initialization error:', error)
      return {
        success: false,
        message: error.message || 'Failed to initialize Paystack transaction'
      }
    }
  }

  // Verify transaction
  async verifyTransaction(reference) {
    try {
      const response = await paystack.transaction.verify(reference)

      if (response.data.status === 'success') {
        return {
          success: true,
          data: {
            reference: response.data.reference,
            amount: response.data.amount / 100, // Convert from kobo
            currency: response.data.currency,
            status: response.data.status,
            gateway_response: response.data.gateway_response,
            paid_at: response.data.paid_at,
            created_at: response.data.created_at,
            customer: response.data.customer,
            metadata: response.data.metadata
          }
        }
      } else {
        return {
          success: false,
          message: 'Transaction not successful',
          data: response.data
        }
      }
    } catch (error) {
      console.error('Paystack verification error:', error)
      return {
        success: false,
        message: error.message || 'Failed to verify Paystack transaction'
      }
    }
  }

  // Create transfer recipient
  async createTransferRecipient(data) {
    try {
      const { type, name, account_number, bank_code, currency = 'NGN' } = data

      const response = await paystack.transferrecipient.create({
        type,
        name,
        account_number,
        bank_code,
        currency
      })

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('Paystack transfer recipient error:', error)
      return {
        success: false,
        message: error.message || 'Failed to create transfer recipient'
      }
    }
  }

  // Initiate transfer
  async initiateTransfer(data) {
    try {
      const { source, amount, recipient, reason, reference } = data

      const response = await paystack.transfer.create({
        source,
        amount: Math.round(amount * 100), // Convert to kobo
        recipient,
        reason,
        reference
      })

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('Paystack transfer error:', error)
      return {
        success: false,
        message: error.message || 'Failed to initiate transfer'
      }
    }
  }

  // Get banks list
  async getBanks(country = 'NG') {
    try {
      const response = await paystack.misc.list_banks({ country })

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('Paystack banks error:', error)
      return {
        success: false,
        message: error.message || 'Failed to get banks list'
      }
    }
  }

  // Get transaction status
  async getTransactionStatus(reference) {
    try {
      const response = await paystack.transaction.fetch(reference)

      return {
        success: true,
        data: {
          reference: response.data.reference,
          status: response.data.status,
          amount: response.data.amount / 100,
          currency: response.data.currency,
          created_at: response.data.created_at,
          paid_at: response.data.paid_at
        }
      }
    } catch (error) {
      console.error('Paystack transaction status error:', error)
      return {
        success: false,
        message: error.message || 'Failed to get transaction status'
      }
    }
  }

  // Create payment page
  async createPaymentPage(data) {
    try {
      const { name, description, amount, redirect_url, custom_fields = [] } = data

      const response = await paystack.page.create({
        name,
        description,
        amount: Math.round(amount * 100),
        redirect_url,
        custom_fields
      })

      return {
        success: true,
        data: response.data
      }
    } catch (error) {
      console.error('Paystack payment page error:', error)
      return {
        success: false,
        message: error.message || 'Failed to create payment page'
      }
    }
  }

  // Generate reference
  generateReference(prefix = 'BSH') {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `${prefix}_${timestamp}_${random}`
  }

  // Validate webhook signature
  validateWebhookSignature(payload, signature, secret) {
    try {
      const crypto = require('crypto')
      const hash = crypto
        .createHmac('sha512', secret)
        .update(payload)
        .digest('hex')
      
      return hash === signature
    } catch (error) {
      console.error('Webhook signature validation error:', error)
      return false
    }
  }
}

module.exports = new PaystackService()
