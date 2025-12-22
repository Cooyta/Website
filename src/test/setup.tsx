import React from 'react'
import { expect, afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import * as matchers from '@testing-library/jest-dom/matchers'

// extends Vitest's expect method with methods from react-testing-library
expect.extend(matchers)

// runs a cleanup after each test case (e.g. clearing jsdom)
afterEach(() => {
  cleanup()
})

// Mock CSS imports
vi.mock('*.css', () => ({}))

// Mock image imports
vi.mock('*.png', () => ({ default: 'mocked-image' }))
vi.mock('*.jpg', () => ({ default: 'mocked-image' }))
vi.mock('*.jpeg', () => ({ default: 'mocked-image' }))
vi.mock('*.svg', () => ({ default: 'mocked-image' }))
vi.mock('*.ico', () => ({ default: 'mocked-image' }))

// Mock lucide-react icons
const MockIcon = ({ className, ...props }: { className?: string; [key: string]: unknown }) =>
  React.createElement('div', { className, ...props }, 'MockedIcon');

vi.mock('lucide-react', () => ({
  Package: MockIcon,
  Search: MockIcon,
  RefreshCw: MockIcon,
  Home: MockIcon,
  Loader2: MockIcon,
  ShoppingCart: MockIcon,
  User: MockIcon,
  Bell: MockIcon,
  Settings: MockIcon,
  LogOut: MockIcon,
  default: MockIcon
}))

// Mock environment variables that might be used in tests
vi.stubEnv('VITE_SUPABASE_URL', 'https://mock.supabase.co')
vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'mock-anon-key')

// Mock Supabase client
const createMockQueryBuilder = (table: string) => {
  let mockData: Record<string, unknown>[] = [];
  if (table === 'categories') {
    mockData = [{ path: 'art_crafts', level: 1 }];
  } else if (table === 'products') {
    mockData = [{ seller_id: 'seller1', category_path: 'art_crafts.painting', status: 'active', stock_quantity: 10, trending_score: 5 }];
  } else if (table === 'orders') {
    mockData = [{ seller_id: 'seller1', buyer_id: 'buyer1' }];
  } else if (table === 'posts') {
    mockData = [{ type: 'text', visibility: 'public' }];
  } else if (table === 'post_likes') {
    mockData = [{ user_id: 'user1', post_id: 'post1' }];
  } else if (table === 'auctions') {
    mockData = [{ product_id: 'prod1', seller_id: 'seller1', status: 'active' }];
  } else if (table === 'conversations') {
    mockData = [{ is_group: false }];
  } else if (table === 'conversation_participants') {
    mockData = [{ conversation_id: 'conv1', user_id: 'user1' }];
  }

  const result = { data: mockData, error: null };
  const builder = {
    select: vi.fn(() => builder),
    insert: vi.fn(() => builder),
    update: vi.fn(() => builder),
    delete: vi.fn(() => builder),
    upsert: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    gt: vi.fn(() => builder),
    limit: vi.fn(() => builder),
    order: vi.fn(() => builder),
    single: vi.fn(() => Promise.resolve(result)),
    then: (resolve: (value: unknown) => unknown) => resolve(result),
  };
  return builder;
};

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn((table) => createMockQueryBuilder(table)),
    rpc: vi.fn(() => Promise.resolve({ data: [], error: null })),
  })),
}))

// Mock react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useLocation: () => ({ pathname: '/' }),
    useNavigate: () => vi.fn(),
    Link: ({ children, to, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) =>
      React.createElement('a', { href: to, ...props }, children),
  }
})