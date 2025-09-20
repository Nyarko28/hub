const jwt = require('jsonwebtoken')

const generateToken = (payload, expiresIn = process.env.JWT_EXPIRE || '7d') => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn })
}

const generateRefreshToken = (payload, expiresIn = process.env.JWT_REFRESH_EXPIRE || '30d') => {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn })
}

const verifyToken = (token, secret = process.env.JWT_SECRET) => {
  try {
    return jwt.verify(token, secret)
  } catch (error) {
    throw error
  }
}

const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET)
  } catch (error) {
    throw error
  }
}

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  verifyRefreshToken
}
