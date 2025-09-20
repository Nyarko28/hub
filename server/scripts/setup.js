#!/usr/bin/env node

const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

console.log('🔧 Setting up Business Startup Hub...\n')

// Check if .env file exists
const envPath = path.join(__dirname, '..', '.env')
const envExamplePath = path.join(__dirname, '..', 'env.example')

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📋 Creating .env file from template...')
    fs.copyFileSync(envExamplePath, envPath)
    console.log('✅ .env file created! Please edit it with your configuration.')
  } else {
    console.error('❌ env.example file not found!')
    process.exit(1)
  }
} else {
  console.log('✅ .env file already exists')
}

// Check if PostgreSQL is running
console.log('🔍 Checking PostgreSQL connection...')
try {
  execSync('psql --version', { stdio: 'pipe' })
  console.log('✅ PostgreSQL is available')
} catch (error) {
  console.error('❌ PostgreSQL not found! Please install PostgreSQL first.')
  console.log('Visit: https://www.postgresql.org/download/')
  process.exit(1)
}

// Run database migrations
console.log('🗄️  Running database migrations...')
try {
  execSync('npm run migrate', { 
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit'
  })
  console.log('✅ Database migrations completed')
} catch (error) {
  console.error('❌ Database migration failed!')
  console.log('Please check your database configuration in .env file')
  process.exit(1)
}

// Run database seeds (optional)
console.log('🌱 Seeding database with sample data...')
try {
  execSync('npm run seed', { 
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit'
  })
  console.log('✅ Database seeded successfully')
} catch (error) {
  console.warn('⚠️  Database seeding failed (this is optional)')
  console.log('You can run "npm run seed" later to add sample data')
}

console.log('\n🎉 Setup completed successfully!')
console.log('\nNext steps:')
console.log('1. Edit server/.env with your configuration')
console.log('2. Run "npm run dev" to start the development servers')
console.log('3. Visit http://localhost:3000 to see the application')
console.log('\nDefault login credentials:')
console.log('Email: admin@example.com')
console.log('Password: password123')
