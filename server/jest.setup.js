// Jest setup file
const knex = require('./config/database')

// Set test environment
process.env.NODE_ENV = 'test'

// Setup database before all tests
beforeAll(async () => {
  // Create test database if it doesn't exist
  // This would typically be done in a separate test database
})

// Clean up after all tests
afterAll(async () => {
  await knex.destroy()
})

// Global test timeout
jest.setTimeout(10000)
