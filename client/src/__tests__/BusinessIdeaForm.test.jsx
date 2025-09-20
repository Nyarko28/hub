import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '../contexts/AuthContext'
import { ThemeProvider } from '../contexts/ThemeContext'
import BusinessIdeaForm from '../components/BusinessIdeaForm'

// Mock the API service
jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}))

const MockedBusinessIdeaForm = ({ onSubmit, onCancel }) => (
  <BrowserRouter>
    <AuthProvider>
      <ThemeProvider>
        <BusinessIdeaForm onSubmit={onSubmit} onCancel={onCancel} />
      </ThemeProvider>
    </AuthProvider>
  </BrowserRouter>
)

describe('BusinessIdeaForm Component', () => {
  const mockOnSubmit = jest.fn()
  const mockOnCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders form fields', () => {
    render(<MockedBusinessIdeaForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)
    
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/funding goal/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/business plan/i)).toBeInTheDocument()
  })

  test('validates required fields', async () => {
    render(<MockedBusinessIdeaForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)
    
    const submitButton = screen.getByRole('button', { name: /submit/i })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument()
    })
  })

  test('submits form with valid data', async () => {
    render(<MockedBusinessIdeaForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)
    
    // Fill in the form
    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: 'Test Business Idea' }
    })
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'This is a test business idea description' }
    })
    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: 'technology' }
    })
    fireEvent.change(screen.getByLabelText(/funding goal/i), {
      target: { value: '50000' }
    })
    fireEvent.change(screen.getByLabelText(/business plan/i), {
      target: { value: 'This is a detailed business plan' }
    })
    
    const submitButton = screen.getByRole('button', { name: /submit/i })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: 'Test Business Idea',
        description: 'This is a test business idea description',
        category: 'technology',
        funding_goal: 50000,
        business_plan: 'This is a detailed business plan',
        market_analysis: '',
        financial_projections: '',
        team_info: '',
        contact_info: ''
      })
    })
  })

  test('calls onCancel when cancel button is clicked', () => {
    render(<MockedBusinessIdeaForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)
    
    const cancelButton = screen.getByRole('button', { name: /cancel/i })
    fireEvent.click(cancelButton)
    
    expect(mockOnCancel).toHaveBeenCalled()
  })

  test('validates funding goal is a positive number', async () => {
    render(<MockedBusinessIdeaForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />)
    
    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: 'Test Business Idea' }
    })
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'This is a test business idea description' }
    })
    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: 'technology' }
    })
    fireEvent.change(screen.getByLabelText(/funding goal/i), {
      target: { value: '-1000' }
    })
    
    const submitButton = screen.getByRole('button', { name: /submit/i })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/funding goal must be a positive number/i)).toBeInTheDocument()
    })
  })
})
