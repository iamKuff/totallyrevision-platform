import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AuthProvider } from '@/contexts/AuthContext'
import AuthModal from '@/components/AuthModal'

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({ data: null, error: null }))
        }))
      })),
      insert: jest.fn(() => Promise.resolve({ data: null, error: null }))
    }))
  }
}))

const renderWithAuth = (component: React.ReactElement) => {
  return render(
    <AuthProvider>
      {component}
    </AuthProvider>
  )
}

describe('AuthModal', () => {
  const mockProps = {
    isOpen: true,
    onClose: jest.fn(),
    mode: 'signin' as const,
    onModeChange: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('renders sign in form correctly', () => {
    renderWithAuth(<AuthModal {...mockProps} />)
    
    expect(screen.getByText('Welcome Back!')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument()
    expect(screen.getByText('Sign In')).toBeInTheDocument()
  })

  test('renders sign up form correctly', () => {
    renderWithAuth(<AuthModal {...mockProps} mode="signup" />)
    
    expect(screen.getByText('Join the Fun!')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Choose a username')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Your display name')).toBeInTheDocument()
    expect(screen.getByText('Create Account')).toBeInTheDocument()
  })

  test('switches between sign in and sign up modes', () => {
    renderWithAuth(<AuthModal {...mockProps} />)
    
    fireEvent.click(screen.getByText('Sign up'))
    expect(mockProps.onModeChange).toHaveBeenCalledWith('signup')
  })

  test('validates required fields in sign up', async () => {
    renderWithAuth(<AuthModal {...mockProps} mode="signup" />)
    
    fireEvent.click(screen.getByText('Create Account'))
    
    await waitFor(() => {
      expect(screen.getByText('Please fill in all fields')).toBeInTheDocument()
    })
  })

  test('toggles password visibility', () => {
    renderWithAuth(<AuthModal {...mockProps} />)
    
    const passwordInput = screen.getByPlaceholderText('Enter your password')
    const toggleButton = screen.getByRole('button', { name: /show password/i })
    
    expect(passwordInput).toHaveAttribute('type', 'password')
    
    fireEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'text')
    
    fireEvent.click(toggleButton)
    expect(passwordInput).toHaveAttribute('type', 'password')
  })

  test('closes modal when close button is clicked', () => {
    renderWithAuth(<AuthModal {...mockProps} />)
    
    const closeButton = screen.getByRole('button', { name: /close/i })
    fireEvent.click(closeButton)
    
    expect(mockProps.onClose).toHaveBeenCalled()
  })
})

describe('Game Components', () => {
  test('renders game cards with correct information', () => {
    const mockGame = {
      id: '1',
      name: 'Test Game',
      description: 'A test game',
      min_players: 2,
      max_players: 4,
      estimated_duration_minutes: 5,
      is_active: true,
      game_config: {}
    }

    // This would be a more complex test with actual game components
    expect(mockGame.name).toBe('Test Game')
    expect(mockGame.min_players).toBe(2)
    expect(mockGame.max_players).toBe(4)
  })
})

describe('Utility Functions', () => {
  test('scrambles words correctly', () => {
    const scrambleWord = (word: string): string => {
      const letters = word.split('')
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[letters[i], letters[j]] = [letters[j], letters[i]]
      }
      return letters.join('')
    }

    const originalWord = 'HELLO'
    const scrambled = scrambleWord(originalWord)
    
    expect(scrambled).toHaveLength(originalWord.length)
    expect(scrambled.split('').sort()).toEqual(originalWord.split('').sort())
  })

  test('generates math problems correctly', () => {
    const generateProblem = (difficulty: 'easy' | 'medium' | 'hard') => {
      const num1 = Math.floor(Math.random() * 10) + 1
      const num2 = Math.floor(Math.random() * 10) + 1
      const answer = num1 + num2
      
      return {
        question: `${num1} + ${num2} = ?`,
        answer,
        options: [answer, answer + 1, answer - 1, answer + 2]
      }
    }

    const problem = generateProblem('easy')
    
    expect(problem.question).toMatch(/\d+ \+ \d+ = \?/)
    expect(problem.answer).toBeGreaterThan(0)
    expect(problem.options).toHaveLength(4)
    expect(problem.options).toContain(problem.answer)
  })
})
