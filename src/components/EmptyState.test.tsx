import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { EmptyState } from '../components/EmptyState'
import { MemoryRouter } from 'react-router-dom'

describe('EmptyState', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(<MemoryRouter>{component}</MemoryRouter>)
  }

  it('renders default empty state', () => {
    renderWithRouter(<EmptyState />)

    expect(screen.getByText('No items found')).toBeInTheDocument()
    expect(screen.getByText('There are no items to display at the moment.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go Home' })).toBeInTheDocument()
  })

  it('renders custom title and description', () => {
    renderWithRouter(
      <EmptyState
        title="Custom Title"
        description="Custom description"
      />
    )

    expect(screen.getByText('Custom Title')).toBeInTheDocument()
    expect(screen.getByText('Custom description')).toBeInTheDocument()
  })

  it('renders search variant', () => {
    renderWithRouter(<EmptyState variant="search" />)

    expect(screen.getByText('No products found')).toBeInTheDocument()
    expect(screen.getByText('Try adjusting your search criteria or browse our categories.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse All Products' })).toBeInTheDocument()
  })

  it('renders error variant', () => {
    renderWithRouter(<EmptyState variant="error" />)

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByText('We encountered an error while loading the content.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try Again' })).toBeInTheDocument()
  })

  it('renders wishlist variant', () => {
    renderWithRouter(<EmptyState variant="wishlist" />)

    expect(screen.getByText('Your wishlist is empty')).toBeInTheDocument()
    expect(screen.getByText('Save items you love to find them easily later.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start Shopping' })).toBeInTheDocument()
  })

  it('renders custom action', () => {
    const mockOnClick = vi.fn()
    renderWithRouter(
      <EmptyState
        action={{
          label: 'Custom Action',
          onClick: mockOnClick
        }}
      />
    )

    const button = screen.getByRole('button', { name: 'Custom Action' })
    expect(button).toBeInTheDocument()

    button.click()
    expect(mockOnClick).toHaveBeenCalled()
  })

  it('renders secondary action', () => {
    renderWithRouter(
      <EmptyState
        action={{ label: 'Primary Action', href: '/primary' }}
        secondaryAction={{ label: 'Secondary Action', href: '/secondary' }}
      />
    )

    expect(screen.getByRole('link', { name: 'Primary Action' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Secondary Action' })).toBeInTheDocument()
  })
})