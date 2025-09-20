import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider, useAuth } from '../contexts/AuthContext'
import api from '../services/api'

// Mock the API service
jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}))

const TestComponent = () => {
  const { user, login, logout, loading } = useAuth()
  
  return (
    <div>
      {loading ? (
        <div>Loading...</div>
      ) : user ? (
        <div>
          <div>Welcome, {user.name}!</div>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <div>
          <div>Not logged in</div>
          <button onClick={() => login('test@example.com', 'password')}>Login</button>
        </div>
      )}
    </div>
  )
}

const MockedTestComponent = () => (
  <BrowserRouter>
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  </BrowserRouter>
)

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })

  test('renders loading state initially', () => {
    render(<MockedTestComponent />)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  test('renders not logged in state when no user', async () => {
    api.get.mockResolvedValue({ data: null })
    
    render(<MockedTestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
  })

  test('handles login successfully', async () => {
    const mockUser = { id: 1, name: 'Test User', email: 'test@example.com' }
    api.post.mockResolvedValue({ data: { user: mockUser, token: 'mock-token' } })
    api.get.mockResolvedValue({ data: mockUser })
    
    render(<MockedTestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
    
    fireEvent.click(screen.getByText('Login'))
    
    await waitFor(() => {
      expect(screen.getByText('Welcome, Test User!')).toBeInTheDocument()
    })
  })

  test('handles login error', async () => {
    api.post.mockRejectedValue(new Error('Login failed'))
    api.get.mockResolvedValue({ data: null })
    
    render(<MockedTestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
    
    fireEvent.click(screen.getByText('Login'))
    
    // Should still show not logged in after failed login
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
  })

  test('handles logout', async () => {
    const mockUser = { id: 1, name: 'Test User', email: 'test@example.com' }
    api.get.mockResolvedValue({ data: mockUser })
    
    // Set up initial logged in state
    localStorage.setItem('token', 'mock-token')
    
    render(<MockedTestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Welcome, Test User!')).toBeInTheDocument()
    })
    
    fireEvent.click(screen.getByText('Logout'))
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
  })
})
