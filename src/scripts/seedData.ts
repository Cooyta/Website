// Minimal seed data for development
export const SEED_DATA = {
  segments: [
    {
      name: 'Test Segment',
      accounts: [
        {
          username: 'testuser',
          display_name: 'Test User',
          email: 'test@example.com',
          bio: 'Test user for development',
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test',
          products: ['Test Product'],
          services: ['Test Service']
        }
      ]
    }
  ]
};