#!/usr/bin/env node

const { spawn } = require('child_process')
const path = require('path')

console.log('🚀 Starting Business Startup Hub...\n')

// Check if .env file exists
const fs = require('fs')
const envPath = path.join(__dirname, '..', '.env')

if (!fs.existsSync(envPath)) {
  console.error('❌ .env file not found!')
  console.log('Please copy server/env.example to server/.env and configure your environment variables.')
  console.log('Example: cp server/env.example server/.env')
  process.exit(1)
}

// Start the server
const server = spawn('node', ['index.js'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  env: { ...process.env, NODE_ENV: process.env.NODE_ENV || 'development' }
})

server.on('error', (err) => {
  console.error('❌ Failed to start server:', err)
  process.exit(1)
})

server.on('exit', (code) => {
  if (code !== 0) {
    console.error(`❌ Server exited with code ${code}`)
    process.exit(code)
  }
})

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...')
  server.kill('SIGINT')
})

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down server...')
  server.kill('SIGTERM')
})
