import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PostCard, Post } from './PostCard';
import { BrowserRouter } from 'react-router-dom';

// Mock dependencies
vi.mock('@/contexts/CartContext', () => ({
  useCart: () => ({
    addToCart: vi.fn(),
  }),
}));

vi.mock('@/contexts/WishlistContext', () => ({
  useWishlist: () => ({
    addToWishlist: vi.fn(),
    removeFromWishlist: vi.fn(),
    isInWishlist: vi.fn(() => false),
  }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: '1', email: 'test@example.com' },
  }),
}));

vi.mock('@/contexts/LikesContext', () => ({
  useLikes: () => ({
    toggleLike: vi.fn(),
    isLiked: vi.fn(() => false),
  }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockPost: Post = {
  id: '1',
  user_id: '1',
  user_name: 'Test User',
  user_username: 'testuser',
  user_avatar: 'https://example.com/avatar.jpg',
  type: 'text',
  content: 'This is a test post',
  image_urls: [],
  price: null,
  sale_type: null,
  auction_end_date: null,
  current_bid: null,
  min_bid: null,
  is_available: true,
  stock_quantity: null,
  tags: [],
  category_path: [],
  material: null,
  condition: null,
  shipping_cost: null,
  estimated_delivery: null,
  likes_count: 10,
  comments_count: 5,
  shares_count: 2,
  created_at: '2023-01-01T00:00:00Z',
};

describe('PostCard', () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        {component}
      </BrowserRouter>
    );
  };

  it('renders post content', () => {
    renderWithRouter(<PostCard post={mockPost} />);
    
    expect(screen.getByText('This is a test post')).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();
  });

  it('displays like and comment counts', () => {
    renderWithRouter(<PostCard post={mockPost} />);
    
    expect(screen.getByText('10')).toBeInTheDocument(); // likes
    expect(screen.getByText('5')).toBeInTheDocument(); // comments
  });

  it('renders image when available', () => {
    const postWithImage = { ...mockPost, image_urls: ['https://example.com/image.jpg'] };
    renderWithRouter(<PostCard post={postWithImage} />);
    
    const image = screen.getByAltText('Post image');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/image.jpg');
  });

  it('shows product details for product posts', () => {
    const productPost = { 
      ...mockPost, 
      type: 'product_promo' as const,
      price: 29.99,
      sale_type: 'fixed_price' as const
    };
    renderWithRouter(<PostCard post={productPost} />);
    
    expect(screen.getByText('$29.99')).toBeInTheDocument();
  });
});