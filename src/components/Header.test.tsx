import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { Header } from './Header'

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    signOut: vi.fn(),
  }),
}))

vi.mock('@/contexts/UserContext', () => ({
  useUser: () => ({
    profile: null,
  }),
}))

vi.mock('@/contexts/ThemeContext', () => ({
  useTheme: () => ({
    theme: 'light',
    setTheme: vi.fn(),
  }),
}))

vi.mock('@/contexts/CartContext', () => ({
  useCart: () => ({
    items: [],
  }),
}))

vi.mock('@/contexts/NotificationsContext', () => ({
  useNotifications: () => ({
    notifications: [],
    unreadCount: 0,
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
  }),
}))

vi.mock('@/hooks/useSearch', () => ({
  useVoiceSearch: () => ({
    isSupported: false,
    isListening: false,
    transcript: '',
    error: null,
    startListening: vi.fn(),
    stopListening: vi.fn(),
    resetTranscript: vi.fn(),
  }),
}))

vi.mock('@/components/CurrencySwitcher', () => ({
  CurrencySwitcher: () => <div>Currency Switcher</div>,
}))

vi.mock('@/components/LanguageSwitcher', () => ({
  LanguageSwitcher: () => <div>Language Switcher</div>,
}))

describe('Header', () => {
  beforeEach(() => {
    vi.stubGlobal('alert', vi.fn())
  })

  const renderHeader = () => {
    return render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    )
  }

  it('renders the BOR logo', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: /bor homepage/i })).toBeInTheDocument()
    expect(screen.getByText('BOR')).toBeInTheDocument()
  })

  it('renders search input', () => {
    renderHeader()
    const searchInput = screen.getByRole('textbox', { name: /search products, sellers, and more/i })
    expect(searchInput).toBeInTheDocument()
  })

  it('renders cart button', () => {
    renderHeader()
    const cartLink = screen.getByRole('link', { name: /cart/i })
    expect(cartLink).toBeInTheDocument()
  })
})
