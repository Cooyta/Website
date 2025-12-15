// Mock authentication system for development
// This replaces Supabase auth when credentials are not available

interface MockUser {
  id: string;
  email: string;
  username?: string;
  displayName?: string;
  avatar?: string;
  user_metadata?: {
    username?: string;
    display_name?: string;
    avatar_url?: string;
    bio?: string;
    location?: string;
    verified?: boolean;
  };
}

interface MockSession {
  user: MockUser;
  access_token: string;
  refresh_token: string;
}

class MockAuth {
  private currentUser: MockUser | null = null;
  private currentSession: MockSession | null = null;
  private listeners: Array<(event: string, session: MockSession | null) => void> = [];

  // Mock user database
  private mockUsers: Record<string, { user: MockUser; password: string }> = {
    'cooyta@test.com': {
      user: {
        id: 'user_cooyta',
        email: 'cooyta.bre@gmail.com',
        user_metadata: {
          username: 'Cooyta',
          display_name: 'Cooyta Bre',
          avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Cooyta',
          bio: 'Passionate creator and developer. Love building amazing user experiences. Email: cooyta.bre@gmail.com',
          location: 'San Francisco, CA',
          verified: true
        }
      },
      password: 'brgk4890'
    },
    'admin@test.com': {
      user: {
        id: 'user_admin',
        email: 'admin@test.com',
        user_metadata: {
          username: 'admin',
          display_name: 'Admin User',
          avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
        }
      },
      password: 'admin123!'
    },
    'testuser@test.com': {
      user: {
        id: 'user_test',
        email: 'testuser@test.com',
        user_metadata: {
          username: 'testuser',
          display_name: 'Test User',
          avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser'
        }
      },
      password: 'test123!'
    },
    'demo@test.com': {
      user: {
        id: 'user_demo',
        email: 'demo@test.com',
        user_metadata: {
          username: 'demo',
          display_name: 'Demo User',
          avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo'
        }
      },
      password: 'demo123!'
    }
  };

  constructor() {
    // Load from localStorage on initialization
    const savedSession = localStorage.getItem('mock_auth_session');
    if (savedSession) {
      try {
        this.currentSession = JSON.parse(savedSession);
        this.currentUser = this.currentSession.user;
      } catch (e) {
        localStorage.removeItem('mock_auth_session');
      }
    }
  }

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check if email is actually a username (no @ symbol)
    let userData;
    if (email.includes('@')) {
      // It's an email
      userData = this.mockUsers[email.toLowerCase()];
    } else {
      // It's a username - find the user by username
      for (const [emailKey, userInfo] of Object.entries(this.mockUsers)) {
        if (userInfo.user.user_metadata?.username?.toLowerCase() === email.toLowerCase()) {
          userData = userInfo;
          break;
        }
      }
    }

    if (!userData || userData.password !== password) {
      return {
        data: { user: null, session: null },
        error: { message: 'Invalid email/username or password' }
      };
    }

    const session: MockSession = {
      user: userData.user,
      access_token: 'mock_access_token_' + Date.now(),
      refresh_token: 'mock_refresh_token_' + Date.now()
    };

    this.currentUser = userData.user;
    this.currentSession = session;

    // Save to localStorage
    localStorage.setItem('mock_auth_session', JSON.stringify(session));

    // Notify listeners
    this.listeners.forEach(listener => listener('SIGNED_IN', session));

    return {
      data: { user: userData.user, session },
      error: null
    };
  }

  async signUp({ email, password, options }: {
    email: string;
    password: string;
    options?: { data?: Record<string, unknown> }
  }) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (this.mockUsers[email.toLowerCase()]) {
      return {
        data: { user: null, session: null },
        error: { message: 'User already exists' }
      };
    }

    const newUser: MockUser = {
      id: 'user_' + Date.now(),
      email: email.toLowerCase(),
      user_metadata: {
        username: options?.data?.username || email.split('@')[0],
        display_name: options?.data?.display_name || email.split('@')[0],
        avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + email,
        bio: options?.data?.bio || '',
        location: options?.data?.location || '',
        verified: options?.data?.verified || false
      }
    };

    this.mockUsers[email.toLowerCase()] = {
      user: newUser,
      password
    };

    const session: MockSession = {
      user: newUser,
      access_token: 'mock_access_token_' + Date.now(),
      refresh_token: 'mock_refresh_token_' + Date.now()
    };

    this.currentUser = newUser;
    this.currentSession = session;

    // Save to localStorage
    localStorage.setItem('mock_auth_session', JSON.stringify(session));

    // Notify listeners
    this.listeners.forEach(listener => listener('SIGNED_IN', session));

    return {
      data: { user: newUser, session },
      error: null
    };
  }

  async signOut() {
    this.currentUser = null;
    this.currentSession = null;
    localStorage.removeItem('mock_auth_session');

    // Notify listeners
    this.listeners.forEach(listener => listener('SIGNED_OUT', null));

    return { error: null };
  }

  async getSession() {
    return {
      data: { session: this.currentSession },
      error: null
    };
  }

  onAuthStateChange(callback: (event: string, session: MockSession | null) => void) {
    this.listeners.push(callback);

    // Return unsubscribe function
    return {
      data: {
        subscription: {
          unsubscribe: () => {
            const index = this.listeners.indexOf(callback);
            if (index > -1) {
              this.listeners.splice(index, 1);
            }
          }
        }
      }
    };
  }

  // Mock OAuth (just simulates success)
  async signInWithOAuth({ provider }: { provider: string }) {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const mockUser: MockUser = {
      id: 'oauth_' + Date.now(),
      email: `${provider}_user@test.com`,
      username: `${provider}_user`,
      displayName: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + provider
    };

    const session: MockSession = {
      user: mockUser,
      access_token: 'mock_oauth_token_' + Date.now(),
      refresh_token: 'mock_oauth_refresh_' + Date.now()
    };

    this.currentUser = mockUser;
    this.currentSession = session;

    localStorage.setItem('mock_auth_session', JSON.stringify(session));
    this.listeners.forEach(listener => listener('SIGNED_IN', session));

    return {
      data: { user: mockUser, session },
      error: null
    };
  }

  async resetPasswordForEmail(email: string) {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`Mock: Password reset email sent to ${email}`);
    return { error: null };
  }
}

// Create mock instances
export const mockAuth = new MockAuth();

// Mock channel for real-time features
class MockChannel {
  private listeners: Array<{ event: string; callback: (...args: unknown[]) => unknown }> = [];
  private presenceStateData: Record<string, unknown> = {};

  on(event: string, options: unknown, callback: (...args: unknown[]) => unknown) {
    this.listeners.push({ event, callback });
    return this;
  }

  subscribe(callback?: () => void) {
    // Simulate successful subscription
    setTimeout(() => {
      if (callback) callback();
    }, 100);
    return this;
  }

  unsubscribe() {
    this.listeners = [];
    return this;
  }

  presenceState() {
    return this.presenceStateData;
  }

  track(data: unknown) {
    // Simulate presence tracking
    return this;
  }

  untrack() {
    // Simulate presence untracking
    return this;
  }
}

// Mock storage for file operations
class MockStorage {
  from(bucket: string) {
    return {
      upload: async (path: string, file: File) => {
        console.log(`Mock: Uploaded file to ${bucket}/${path}`);
        return { data: { path }, error: null };
      },
      getPublicUrl: (path: string) => {
        return { data: { publicUrl: `https://mock-storage.com/${bucket}/${path}` } };
      }
    };
  }
}

// Extend MockAuth with additional methods
class ExtendedMockAuth extends MockAuth {
  async getUser() {
    return {
      data: { user: this.currentUser },
      error: null
    };
  }

  async setSession(session: unknown) {
    this.currentUser = session.user;
    this.currentSession = session;
    localStorage.setItem('mock_auth_session', JSON.stringify(session));
    return { data: { user: session.user, session }, error: null };
  }

  async updateUser(updates: unknown) {
    if (this.currentUser && updates.password) {
      // In mock mode, just simulate password update
      console.log('Mock: Password updated');
      return { data: { user: this.currentUser }, error: null };
    }
    return { data: { user: this.currentUser }, error: null };
  }
}

// Mock data
const mockPosts = [
  {
    id: '1',
    user_id: '1',
    content: 'This is a sample post',
    images: [],
    type: 'text',
    visibility: 'public',
    created_at: '2023-01-01T00:00:00Z',
  },
  {
    id: '2',
    user_id: '2',
    content: 'Another sample post',
    images: ['https://picsum.photos/400/300'],
    type: 'image',
    visibility: 'public',
    created_at: '2023-01-02T00:00:00Z',
  },
];

// Mock Supabase client that uses our mock auth
export const mockSupabase = {
  auth: new ExtendedMockAuth(),
  from: (table: string) => {
    if (table === 'posts') {
      return {
        select: () => ({
          eq: () => ({
            single: () => ({ data: null, error: null }),
            limit: (n: number) => ({ data: mockPosts.slice(0, n), error: null }),
            order: () => ({
              limit: (n: number) => ({ data: mockPosts.slice(0, n), error: null })
            })
          }),
          limit: (n: number) => ({ data: mockPosts.slice(0, n), error: null }),
          order: () => ({
            limit: (n: number) => ({ data: mockPosts.slice(0, n), error: null })
          })
        }),
        insert: () => ({ data: null, error: null }),
        update: () => ({ data: null, error: null }),
        delete: () => ({ data: null, error: null })
      };
    }
    return {
      select: () => ({
        eq: () => ({
          single: () => ({ data: null, error: null }),
          limit: () => ({ data: [], error: null }),
          order: () => ({
            limit: () => ({ data: [], error: null })
          })
        }),
        limit: () => ({ data: [], error: null }),
        order: () => ({
          limit: () => ({ data: [], error: null })
        })
      }),
      insert: () => ({ data: null, error: null }),
      update: () => ({ data: null, error: null }),
      delete: () => ({ data: null, error: null })
    };
  },
  channel: (name: string) => new MockChannel(),
  storage: new MockStorage(),
  removeChannel: (channel: unknown) => {
    console.log('Mock: Channel removed');
  },
  functions: {
    invoke: async () => {
      throw new Error('Edge functions not available in mock mode');
    }
  }
};