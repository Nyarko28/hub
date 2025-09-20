import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../contexts/AuthContext'
import { ThemeProvider } from '../contexts/ThemeContext'
import App from '../App'

// Mock the API service
jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}))

const MockedApp = () => (
  <BrowserRouter>
    <AuthProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </AuthProvider>
  </BrowserRouter>
)

describe('App Component', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks()
  })

  test('renders without crashing', () => {
    render(<MockedApp />)
    expect(screen.getByText(/Business Startup Hub/i)).toBeInTheDocument()
  })

  test('renders navigation links', () => {
    render(<MockedApp />)
    expect(screen.getByText(/Home/i)).toBeInTheDocument()
    expect(screen.getByText(/Business Ideas/i)).toBeInTheDocument()
    expect(screen.getByText(/Login/i)).toBeInTheDocument()
    expect(screen.getByText(/Register/i)).toBeInTheDocument()
  })

  test('renders footer', () => {
    render(<MockedApp />)
    expect(screen.getByText(/© 2024 Business Startup Hub/i)).toBeInTheDocument()
  })
})
