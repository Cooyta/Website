import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { UserProvider } from '@/contexts/UserContext';
import { CartProvider } from '@/contexts/CartContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { Header } from './Header';

const createTestWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <UserProvider>
            <CartProvider>
              <BrowserRouter>
                {children}
              </BrowserRouter>
            </CartProvider>
          </UserProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

describe('Header', () => {
  const TestWrapper = createTestWrapper();

  it('renders the BOR logo', () => {
    render(<Header />, { wrapper: TestWrapper });
    expect(screen.getByText('BOR')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<Header />, { wrapper: TestWrapper });
    const searchInput = screen.getByPlaceholderText(/search by/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('renders cart button', () => {
    render(<Header />, { wrapper: TestWrapper });
    // Look for shopping cart icon/button
    const cartButton = screen.getByRole('button', { name: /shopping cart/i });
    expect(cartButton).toBeInTheDocument();
  });
});