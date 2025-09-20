const knex = require('knex')
const { Pool } = require('pg')

// Knex configuration for migrations and queries
const knexConfig = {
  client: 'pg',
  connection: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'business_startup_hub',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  },
  migrations: {
    directory: './migrations'
  },
  seeds: {
    directory: './seeds'
  }
}

const db = knex(knexConfig)

// Direct PostgreSQL connection for complex queries
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'chlorophyll',
  database: process.env.DB_NAME || 'business_startup_hub',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
})

const connectDB = async () => {
  try {
    // Test the connection
    await db.raw('SELECT 1')
    console.log('✅ Database connected successfully')
    
    // Run migrations
    await db.migrate.latest()
    console.log('✅ Database migrations completed')
    
    // Run seeds in development
    if (process.env.NODE_ENV === 'development') {
      await db.seed.run()
      console.log('✅ Database seeds completed')
    }
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    throw error
  }
}

const closeDB = async () => {
  try {
    await db.destroy()
    await pool.end()
    console.log('✅ Database connections closed')
  } catch (error) {
    console.error('❌ Error closing database connections:', error)
  }
}

module.exports = {
  db,
  pool,
  connectDB,
  closeDB
}
