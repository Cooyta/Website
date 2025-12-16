// FULL Supabase Mock – FINAL VERSION
// Drop-in replacement for createClient()

type MockResponse<T = unknown> = { data: T | null; error: Error | null };

const chain = () => ({
  select: chain(),
  insert: chain(),
  update: chain(),
  upsert: chain(),
  delete: chain(),

  eq: chain(),
  neq: chain(),
  ilike: chain(),
  gt: chain(),
  gte: chain(),
  lt: chain(),
  lte: chain(),
  contains: chain(),
  filter: chain(),
  range: chain(),
  not: chain(),

  single: async (): Promise<MockResponse> => ({ data: null, error: null }),
});

// Mock user data
const mockUsers = {
  'cooyta@test.com': {
    id: 'user-cooyta',
    email: 'cooyta@test.com',
    user_metadata: {
      display_name: 'Cooyta',
      username: 'cooyta',
      avatar_url: '/placeholder.svg'
    }
  },
  'admin@test.com': {
    id: 'user-admin',
    email: 'admin@test.com',
    user_metadata: {
      display_name: 'Admin',
      username: 'admin',
      avatar_url: '/placeholder.svg'
    }
  },
  'testuser@test.com': {
    id: 'user-test',
    email: 'testuser@test.com',
    user_metadata: {
      display_name: 'Test User',
      username: 'testuser',
      avatar_url: '/placeholder.svg'
    }
  },
  'demo@test.com': {
    id: 'user-demo',
    email: 'demo@test.com',
    user_metadata: {
      display_name: 'Demo User',
      username: 'demo',
      avatar_url: '/placeholder.svg'
    }
  }
};

// Mock session storage
let currentUser: unknown = null;
let currentSession: unknown = null;

export const supabase = {
  // AUTH ------------------------------------------------
  auth: {
    getUser: async () => ({
      data: { user: currentUser },
      error: null
    }),

    getSession: async () => ({
      data: { session: currentSession },
      error: null
    }),

    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      const user = mockUsers[email as keyof typeof mockUsers];
      if (user && password) {
        currentUser = user;
        currentSession = {
          user,
          access_token: 'mock-token',
          refresh_token: 'mock-refresh-token'
        };
        return { data: { user, session: currentSession }, error: null };
      }
      return { data: null, error: { message: 'Invalid credentials' } };
    },

    signInWithOAuth: async ({ provider }: { provider: string }) => {
      // Mock OAuth sign in
      const mockUser = {
        id: 'oauth-user-id',
        email: `oauth@${provider}.com`,
        user_metadata: {
          display_name: `OAuth ${provider} User`,
          username: `oauth_${provider}`,
          avatar_url: '/placeholder.svg'
        }
      };
      currentUser = mockUser;
      currentSession = {
        user: mockUser,
        access_token: 'mock-oauth-token',
        refresh_token: 'mock-oauth-refresh-token'
      };
      return { data: { user: mockUser, session: currentSession }, error: null };
    },

    signUp: async ({ email, password }: { email: string; password: string }) => {
      // Mock sign up
      const newUser = {
        id: `user-${Date.now()}`,
        email,
        user_metadata: {
          display_name: email.split('@')[0],
          username: email.split('@')[0],
          avatar_url: '/placeholder.svg'
        }
      };
      mockUsers[email as keyof typeof mockUsers] = newUser;
      currentUser = newUser;
      currentSession = {
        user: newUser,
        access_token: 'mock-signup-token',
        refresh_token: 'mock-signup-refresh-token'
      };
      return { data: { user: newUser, session: currentSession }, error: null };
    },

    updateUser: async ({ data }: { data: unknown }) => {
      if (currentUser) {
        currentUser.user_metadata = { ...currentUser.user_metadata, ...data };
        return { data: { user: currentUser }, error: null };
      }
      return { data: null, error: { message: 'No user logged in' } };
    },

    setSession: async ({ access_token, refresh_token }: { access_token: string; refresh_token?: string }) => {
      if (currentUser) {
        currentSession = {
          user: currentUser,
          access_token,
          refresh_token: refresh_token || 'mock-refresh-token'
        };
        return { data: { session: currentSession }, error: null };
      }
      return { data: null, error: { message: 'Invalid session' } };
    },
    signOut: async () => {
      currentUser = null;
      currentSession = null;
      return { error: null };
    },

    onAuthStateChange: (callback: (event: string, session: unknown) => void) => ({
      data: {
        subscription: {
          unsubscribe: () => {}
        }
      }
    })
  },

  // REALTIME ------------------------------------------------
  channel: (name: string) => {
    const listeners: Array<{ event: string; callback: (payload: unknown) => void }> = [];
    return {
      on: (type: string, filter: Record<string, unknown>, callback: (payload: unknown) => void) => {
        listeners.push({ event: type, callback });
        return {
          subscribe: () => ({ unsubscribe: () => {} })
        };
      }
    };
  },

  // RPC ------------------------------------------------
  rpc: (fn: string, params?: unknown) => {
    console.log('Mock RPC call:', fn, params);
    return { data: null, error: null };
  },

  // TABLE OPERATIONS ------------------------------------------------
  from: (tableName: string) => ({
    select: (columns?: string) => ({
      eq: (column: string, value: unknown) => ({
        single: async () => {
          // Mock data based on table
          if (tableName === 'profiles' && value) {
            return { data: mockUsers[value as keyof typeof mockUsers] || null, error: null };
          }
          return { data: null, error: null };
        },
        order: () => ({
          limit: () => ({
            range: () => Promise.resolve({ data: [], error: null })
          })
        }),
        then: (callback: unknown) => callback({ data: [], error: null })
      }),
      ilike: (column: string, pattern: string) => ({
        limit: () => Promise.resolve({ data: [], error: null })
      }),
      limit: (count: number) => ({
        then: (callback: unknown) => callback({ data: [], error: null })
      }),
      then: (callback: unknown) => callback({ data: [], error: null })
    }),
    insert: (data: unknown) => ({
      select: () => ({
        single: async () => ({ data: { ...data, id: 'mock-id' }, error: null })
      }),
      then: (callback: unknown) => callback({ data: null, error: null })
    }),
    update: (data: unknown) => ({
      eq: (column: string, value: unknown) => ({
        then: (callback: unknown) => callback({ data: null, error: null })
      })
    }),
    delete: () => ({
      eq: (column: string, value: unknown) => ({
        then: (callback: unknown) => callback({ data: null, error: null })
      })
    })
  }),

  // STORAGE ------------------------------------------------
  storage: {
    from: (bucket: string) => ({
      upload: (path: string, file: File) => Promise.resolve({ data: { path }, error: null }),
      getPublicUrl: (path: string) => ({ data: { publicUrl: `https://mock-storage.com/${path}` } })
    })
   },

  removeChannel: () => {},

  // For compatibility with `.realtime`
  realtime: {
    on: () => ({}),
  },
};
