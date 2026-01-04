# Bor - AI-Powered Marketplace Platform

## 🚀 Project Overview

Bor is a comprehensive, AI-driven marketplace platform that revolutionizes online shopping by combining cutting-edge technologies with social commerce features. The platform connects buyers with unique handmade, professional, and hybrid products from trusted sellers worldwide.

## ✨ Key Features

### 🤖 AI-Powered Shopping Experience
- **Smart Search**: Natural language processing for intuitive product discovery
- **Voice Search**: Hands-free shopping with speech-to-text capabilities
- **Image Search**: Upload photos to find similar products
- **Personalized Recommendations**: AI-driven suggestions based on browsing history
- **Dynamic Filtering**: Intelligent filters that adapt based on category and user behavior

### 🛍️ Advanced Marketplace
- **4-Level Hierarchical Categories**: Main > Sub > Segment > Subsegment categorization
- **Advanced Product Management**: Variants, attributes, inventory tracking, condition types
- **Multiple Product Types**: Physical, digital, and service offerings
- **Auction System**: Real-time bidding with reserve prices and auto-ending
- **Custom Orders**: Service requests and custom project commissions
- **Discount System**: Flexible coupons, promotions, and seller-specific offers

### 🎨 Immersive Features
- **AR Product Visualization**: See products in your actual space using WebXR
- **Blockchain Authenticity**: NFT-style certificates for product verification
- **Social Commerce**: Shoppable posts from Instagram and TikTok
- **Advanced Analytics**: AI-powered business intelligence for sellers

### 📱 Modern User Experience
- **Responsive Design**: Perfect experience across desktop, tablet, and mobile
- **Progressive Web App**: Installable app experience with offline capabilities
- **Real-time Updates**: Live notifications, bidding, and chat
- **Accessibility**: WCAG compliant for inclusive shopping

## 🏗️ Architecture

### Tech Stack
**Frontend:**
- React 18 with TypeScript
- Tailwind CSS + shadcn/ui components
- React Query for data management
- React Router for navigation
- WebXR for AR experiences

**Backend:**
- Supabase (PostgreSQL + Edge Functions)
- Express.js API server
- Real-time subscriptions
- RESTful API design

**AI & Analytics:**
- Custom recommendation algorithms
- Image analysis and processing
- Natural language processing
- Predictive analytics

### Project Structure
```
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Route-based page components
│   ├── contexts/           # React context providers
│   ├── hooks/              # Custom React hooks
│   ├── types/              # TypeScript definitions
│   └── lib/                # Utilities and configurations
├── server/                 # Express API server
├── supabase/               # Database migrations & functions
└── public/                 # Static assets
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```

   Configure your environment variables:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_SUPABASE_SERVICE_ROLE=your_supabase_service_role_key
   ```

4. **Database Setup**
   ```bash
   # Apply Supabase migrations
   supabase db push

   # Seed initial data
   npm run seed
   ```

5. **Start development servers**
   ```bash
   # Start frontend
   npm run dev

   # Start backend API (in another terminal)
   npm run dev:server
   ```

6. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```

## 📊 API Endpoints

### Core Endpoints
- `GET /api/products` - List products with filtering
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (sellers)
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/cart` - Get shopping cart
- `POST /api/cart/items` - Add item to cart

### Social Features
- `GET /api/posts` - Get social posts
- `POST /api/post/create` - Create post
- `GET /api/conversations` - Get user conversations
- `POST /api/conversations/:id/messages` - Send message

### Advanced Features
- `GET /api/reviews` - Get product reviews
- `POST /api/reviews` - Create review
- `GET /api/wishlist` - Get user wishlist
- `POST /api/follow` - Follow user

## 🔧 Development

### Available Scripts
```bash
# Development
npm run dev          # Start development server
npm run dev:full     # Start frontend + backend server
npm run preview      # Preview production build

# Building
npm run build        # Build for production
npm run build:dev    # Build for development

# Quality & Testing
npm run lint         # Run ESLint
npm run lint:fix     # Run ESLint and fix issues
npm run test         # Run test suite
npm run test:watch   # Run tests in watch mode
npm run test:e2e     # Run end-to-end tests

# Automation
npm run setup        # Install deps + lint fix
npm run validate     # Lint + test (no build)
npm run check        # Full pipeline: lint + test + build

# Database
npm run seed         # Seed database with sample data
npm run seed:comprehensive  # Seed with full demo data
```

### Full Repair Pipeline

To ensure the project is fully working:

```bash
# 1. Install dependencies
npm install

# 2. Run full check (lint, test, build)
npm run check

# 3. If all passes, start development
npm run dev
```

### Code Quality
- **ESLint**: Configured for React and TypeScript best practices
- **TypeScript**: Strict type checking enabled
- **Prettier**: Consistent code formatting
- **Husky**: Pre-commit hooks for quality assurance

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on every push to main branch

### Supabase Deployment
1. Create Supabase project
2. Run migrations: `supabase db push`
3. Deploy Edge Functions: `supabase functions deploy`

### Environment Variables
```env
# Frontend
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Backend
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
```

## 🎯 Business Impact

### For Buyers
- **Immersive Shopping**: AR visualization reduces purchase uncertainty
- **Trust Building**: Blockchain verification ensures authenticity
- **Personalized Discovery**: AI recommendations improve satisfaction
- **Social Shopping**: Shoppable posts from favorite creators

### For Sellers
- **Advanced Analytics**: Data-driven business optimization
- **Authenticity Premium**: Blockchain certificates command higher prices
- **Social Reach**: Expanded audience through shoppable content
- **Competitive Edge**: Cutting-edge technology differentiation

### For Platform
- **Market Leadership**: First-to-market AR and blockchain features
- **Higher Conversion**: Immersive experiences drive purchases
- **Trust Economy**: Blockchain verification builds marketplace credibility
- **Data Monetization**: Advanced analytics create new revenue streams

## 📈 Roadmap

### Phase 5: Scaling & Optimization
- [ ] Performance monitoring and optimization
- [ ] Advanced caching strategies
- [ ] CDN integration
- [ ] Database query optimization

### Phase 6: Advanced AI Features
- [ ] Computer vision for product recognition
- [ ] Predictive pricing algorithms
- [ ] Automated content generation
- [ ] Voice commerce integration

### Phase 7: Global Expansion
- [ ] Multi-language support
- [ ] International payment processing
- [ ] Localized recommendations
- [ ] Global shipping optimization

## 🤝 Contributing

We welcome contributions from the community!

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and ensure tests pass
4. Commit with conventional commits: `git commit -m "feat: add amazing feature"`
5. Push to your branch and open a Pull Request

### Guidelines
- Follow established ESLint and Prettier configuration
- Add tests for new features and bug fixes
- Update documentation as needed
- Ensure accessibility compliance
- Consider performance implications

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Supabase** for the amazing backend-as-a-service platform
- **shadcn/ui** for the beautiful component library
- **Tailwind CSS** for the utility-first CSS framework
- **React** for the powerful frontend framework
- **Our amazing community** of artisans, sellers, and shoppers

---

**Built with ❤️ by the Bor team**

*Empowering creators, delighting shoppers, transforming commerce.*