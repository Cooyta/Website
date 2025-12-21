import { render, screen } from '@testing-library/react';
import { Header } from './Header';

describe('Header', () => {
  it('renders the BOR logo', () => {
    render(<Header />);
    expect(screen.getByText('BOR')).toBeInTheDocument();
  });

  it('renders search input', () => {
    render(<Header />);
    const searchInput = screen.getByPlaceholderText(/search by/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('renders cart button', () => {
    render(<Header />);
    // Look for shopping cart icon/button
    const cartButton = screen.getByRole('button', { name: /shopping cart/i });
    expect(cartButton).toBeInTheDocument();
  });
});