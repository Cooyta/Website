// src/App.tsx

import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Main pages
const Home = lazy(() => import("./pages/Home"));
const Feed = lazy(() => import("./pages/Feed"));
const Explore = lazy(() => import("./pages/Explore"));
const Search = lazy(() => import("./pages/Search"));

// Category pages
const CategoriesPage = lazy(() => import("./pages/CategoriesPage"));
const SubCategoriesPage = lazy(() => import("./pages/SubCategoriesPage"));
const CategoryProductsPage = lazy(() => import("./pages/CategoryProductsPage"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));

// Product pages
const ProductDetail = lazy(() => import("./pages/ProductDetail"));

// User pages
const Profile = lazy(() => import("./pages/Profile"));
const UserProfile = lazy(() => import("./pages/UserProfile"));
const SellerProfile = lazy(() => import("./pages/SellerProfile"));
const Seller = lazy(() => import("./pages/Seller"));
const SellerDashboard = lazy(() => import("./pages/SellerDashboard"));
const SellerOrderManagement = lazy(() => import("./pages/SellerOrderManagement"));
const Settings = lazy(() => import("./pages/Settings"));
const Notifications = lazy(() => import("./pages/Notifications"));

// Social pages
const PostDetail = lazy(() => import("./pages/PostDetail"));
const Groups = lazy(() => import("./pages/Groups"));
const GroupsAndCommunities = lazy(() => import("./pages/GroupsAndCommunities"));
const Auctions = lazy(() => import("./pages/Auctions"));
const Events = lazy(() => import("./pages/Events"));
const Followers = lazy(() => import("./pages/Followers"));
const Activity = lazy(() => import("./pages/Activity"));
const SavedPosts = lazy(() => import("./pages/SavedPosts"));

// Shopping pages
const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const OrderTrackingAndHistory = lazy(() => import("./pages/OrderTrackingAndHistory"));
const Discounts = lazy(() => import("./pages/Discounts"));
const Deals = lazy(() => import("./pages/Deals"));
const GiftCards = lazy(() => import("./pages/GiftCards"));
const RecentlyViewed = lazy(() => import("./pages/RecentlyViewed"));
const Compare = lazy(() => import("./pages/Compare"));
const MyReviews = lazy(() => import("./pages/MyReviews"));

// Communication pages
const Messages = lazy(() => import("./pages/Messages"));

// Service pages
const Services = lazy(() => import("./pages/Services"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail"));
const ServiceRequests = lazy(() => import("./pages/ServiceRequests"));

// Auction pages
const AuctionDetail = lazy(() => import("./pages/AuctionDetail"));

// Admin pages
const Admin = lazy(() => import("./pages/Admin"));
const AdminAuth = lazy(() => import("./pages/AdminAuth"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminContent = lazy(() => import("./pages/admin/Content"));
const AdminPayments = lazy(() => import("./pages/admin/Payments"));
const AdminReports = lazy(() => import("./pages/admin/Reports"));
const AdminModeration = lazy(() => import("./pages/admin/Moderation"));
const AdminAnalytics = lazy(() => import("./pages/admin/Analytics"));
const AnalyticsDashboard = lazy(() => import("./pages/AnalyticsDashboard"));

// Pricing page
const Pricing = lazy(() => import("./pages/Pricing"));

// Auth pages
const Auth = lazy(() => import("./pages/Auth"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Onboarding = lazy(() => import("./pages/Onboarding"));

// Information pages
const AboutUs = lazy(() => import("./pages/AboutUs"));
const Contact = lazy(() => import("./pages/Contact"));
const HelpAndSupportCenter = lazy(() => import("./pages/HelpAndSupportCenter"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const Accessibility = lazy(() => import("./pages/Accessibility"));
const ShippingInformation = lazy(() => import("./pages/ShippingInformation"));
const ReturnAndRefundPolicy = lazy(() => import("./pages/ReturnAndRefundPolicy"));
const Careers = lazy(() => import("./pages/Careers"));
const PressAndMedia = lazy(() => import("./pages/PressAndMedia"));
const InvestorRelations = lazy(() => import("./pages/InvestorRelations"));
const Industries = lazy(() => import("./pages/Industries"));
const Artisans = lazy(() => import("./pages/Artisans"));
const BrandPagesAndManufacturerHub = lazy(() => import("./pages/BrandPagesAndManufacturerHub"));
const OnsiteCurrencyAndRewards = lazy(() => import("./pages/OnsiteCurrencyAndRewards"));
const CommunityForum = lazy(() => import("./pages/CommunityForum"));
const Blog = lazy(() => import("./pages/Blog"));

// Legal & Policy pages
const CookiePolicy = lazy(() => import("./pages/CookiePolicy"));
const SellerPolicy = lazy(() => import("./pages/SellerPolicy"));
const BuyerProtection = lazy(() => import("./pages/BuyerProtection"));
const CommunityGuidelines = lazy(() => import("./pages/CommunityGuidelines"));
const Security = lazy(() => import("./pages/Security"));
const GDPR = lazy(() => import("./pages/GDPR"));
const DMCA = lazy(() => import("./pages/DMCA"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const Advertise = lazy(() => import("./pages/Advertise"));
const Copyright = lazy(() => import("./pages/Copyright"));

// Admin Category Management
const AdminCategories = lazy(() => import("./pages/admin/Categories"));
const AdminSettings = lazy(() => import("./pages/admin/Settings"));
const AdminLogs = lazy(() => import("./pages/admin/Logs"));
const AdminCoupons = lazy(() => import("./pages/admin/Coupons"));
const AdminShipping = lazy(() => import("./pages/admin/Shipping"));

// Dispute resolution
const DisputeResolution = lazy(() => import("./pages/DisputeResolution"));

// Appeals
const Appeals = lazy(() => import("./pages/Appeals"));

// Create pages
const CreatePost = lazy(() => import("./pages/CreatePost"));
const CreateProduct = lazy(() => import("./pages/CreateProduct"));

// Seller sub-pages
const NewProduct = lazy(() => import("./pages/seller/NewProduct"));
const EditProduct = lazy(() => import("./pages/seller/EditProduct"));
const AdvancedSellerAnalytics = lazy(() => import("./pages/seller/AdvancedSellerAnalytics"));
const SellerInventory = lazy(() => import("./pages/seller/Inventory"));
const SellerPayouts = lazy(() => import("./pages/seller/Payouts"));
const SellerReviews = lazy(() => import("./pages/seller/Reviews"));
const SellerSettings = lazy(() => import("./pages/seller/Settings"));
const SellerPromotions = lazy(() => import("./pages/seller/Promotions"));

// Error pages
const NotFound = lazy(() => import("./pages/NotFound"));

export const router = createBrowserRouter([
  // Main pages
  {
    path: "/",
    element: (
      <Layout>
        <Home />
      </Layout>
    ),
  },
  {
    path: "/feed",
    element: (
      <Layout>
        <Feed />
      </Layout>
    ),
  },
  {
    path: "/explore",
    element: (
      <Layout>
        <Explore />
      </Layout>
    ),
  },
  {
    path: "/search",
    element: (
      <Layout>
        <Search />
      </Layout>
    ),
  },

  // Category pages
  {
    path: "/categories",
    element: (
      <Layout>
        <CategoriesPage />
      </Layout>
    ),
  },
  {
    path: "/categories/:categoryName",
    element: (
      <Layout>
        <SubCategoriesPage />
      </Layout>
    ),
  },
  {
    path: "/categories/:categoryName/:subCategoryName/:segmentName?/:subsegmentName?",
    element: (
      <Layout>
        <CategoryProductsPage />
      </Layout>
    ),
  },

  // New category browsing routes
  {
    path: "/products",
    element: (
      <Layout>
        <CategoryPage entityType="product" />
      </Layout>
    ),
  },
  {
    path: "/products/:category",
    element: (
      <Layout>
        <CategoryPage entityType="product" />
      </Layout>
    ),
  },
  {
    path: "/products/:category/*",
    element: (
      <Layout>
        <CategoryPage entityType="product" />
      </Layout>
    ),
  },

  // Content browsing routes
  {
    path: "/content",
    element: (
      <Layout>
        <CategoryPage entityType="content" />
      </Layout>
    ),
  },
  {
    path: "/content/:category",
    element: (
      <Layout>
        <CategoryPage entityType="content" />
      </Layout>
    ),
  },

  // Product pages
  {
    path: "/product/:productSlug",
    element: (
      <Layout>
        <ProductDetail />
      </Layout>
    ),
  },

  // User pages
  {
    path: "/profile",
    element: (
      <Layout>
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/account",
    element: (
      <Layout>
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/settings",
    element: (
      <Layout>
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/notifications",
    element: (
      <Layout>
        <ProtectedRoute>
          <Notifications />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/:sellerId",
    element: (
      <Layout>
        <SellerProfile />
      </Layout>
    ),
  },
  {
    path: "/seller",
    element: (
      <Layout>
        <Seller />
      </Layout>
    ),
  },
  {
    path: "/seller/dashboard",
    element: (
      <Layout>
        <ProtectedRoute>
          <SellerDashboard />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/orders",
    element: (
      <Layout>
        <ProtectedRoute>
          <SellerOrderManagement />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/product/new",
    element: (
      <Layout>
        <ProtectedRoute>
          <NewProduct />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/product/:productId/edit",
    element: (
      <Layout>
        <ProtectedRoute>
          <EditProduct />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/analytics",
    element: (
      <Layout>
        <ProtectedRoute>
          <AdvancedSellerAnalytics />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/inventory",
    element: (
      <Layout>
        <ProtectedRoute>
          <SellerInventory />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/payouts",
    element: (
      <Layout>
        <ProtectedRoute>
          <SellerPayouts />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/reviews",
    element: (
      <Layout>
        <ProtectedRoute>
          <SellerReviews />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/settings",
    element: (
      <Layout>
        <ProtectedRoute>
          <SellerSettings />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/seller/promotions",
    element: (
      <Layout>
        <ProtectedRoute>
          <SellerPromotions />
        </ProtectedRoute>
      </Layout>
    ),
  },

  // Social pages
  {
    path: "/post/:postId",
    element: (
      <Layout>
        <PostDetail />
      </Layout>
    ),
  },
  {
    path: "/groups",
    element: (
      <Layout>
        <Groups />
      </Layout>
    ),
  },
  {
    path: "/communities",
    element: (
      <Layout>
        <GroupsAndCommunities />
      </Layout>
    ),
  },
  {
    path: "/auctions",
    element: (
      <Layout>
        <Auctions />
      </Layout>
    ),
  },
  {
    path: "/auctions/:auctionId",
    element: (
      <Layout>
        <AuctionDetail />
      </Layout>
    ),
  },
  {
    path: "/events",
    element: (
      <Layout>
        <Events />
      </Layout>
    ),
  },

  // Shopping pages
  {
    path: "/cart",
    element: (
      <Layout>
        <Cart />
      </Layout>
    ),
  },
  {
    path: "/wishlist",
    element: (
      <Layout>
        <Wishlist />
      </Layout>
    ),
  },
  {
    path: "/followers",
    element: (
      <Layout>
        <ProtectedRoute>
          <Followers />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/following",
    element: (
      <Layout>
        <ProtectedRoute>
          <Followers />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/activity",
    element: (
      <Layout>
        <ProtectedRoute>
          <Activity />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/saved",
    element: (
      <Layout>
        <ProtectedRoute>
          <SavedPosts />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/checkout",
    element: (
      <Layout>
        <ProtectedRoute>
          <Checkout />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/order/confirmation/:orderId",
    element: (
      <Layout>
        <ProtectedRoute>
          <OrderConfirmation />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/orders",
    element: (
      <Layout>
        <ProtectedRoute>
          <OrderTrackingAndHistory />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/discounts",
    element: (
      <Layout>
        <Discounts />
      </Layout>
    ),
  },
  {
    path: "/deals",
    element: (
      <Layout>
        <Deals />
      </Layout>
    ),
  },
  {
    path: "/gift-cards",
    element: (
      <Layout>
        <ProtectedRoute>
          <GiftCards />
        </ProtectedRoute>
      </Layout>
    ),
  },
  {
    path: "/recently-viewed",
    element: (
      <Layout>
        <RecentlyViewed />
      </Layout>
    ),
  },
  {
    path: "/compare",
    element: (
      <Layout>
        <Compare />
      </Layout>
    ),
  },
  {
    path: "/my-reviews",
    element: (
      <Layout>
        <ProtectedRoute>
          <MyReviews />
        </ProtectedRoute>
      </Layout>
    ),
  },

  // Communication pages
  {
    path: "/messages",
    element: (
      <Layout>
        <ProtectedRoute>
          <Messages />
        </ProtectedRoute>
      </Layout>
    ),
  },

  // Service pages
  {
    path: "/services",
    element: (
      <Layout>
        <Services />
      </Layout>
    ),
  },
  {
    path: "/services/:serviceId",
    element: (
      <Layout>
        <ServiceDetail />
      </Layout>
    ),
  },
  {
    path: "/service-requests",
    element: (
      <Layout>
        <ServiceRequests />
      </Layout>
    ),
  },

  // Pricing page
  {
    path: "/pricing",
    element: (
      <Layout>
        <Pricing />
      </Layout>
    ),
  },

  // Admin pages
  {
    path: "/admin",
    element: <Admin />,
  },
  {
    path: "/admin/auth",
    element: <AdminAuth />,
  },
  {
    path: "/admin/dashboard",
    element: (
      <Layout>
        <AdminDashboard />
      </Layout>
    ),
  },
  {
    path: "/admin/analytics",
    element: (
      <Layout>
        <AnalyticsDashboard />
      </Layout>
    ),
  },
  {
    path: "/admin/users",
    element: (
      <Layout>
        <AdminUsers />
      </Layout>
    ),
  },
  {
    path: "/admin/content",
    element: (
      <Layout>
        <AdminContent />
      </Layout>
    ),
  },
  {
    path: "/admin/payments",
    element: (
      <Layout>
        <AdminPayments />
      </Layout>
    ),
  },
  {
    path: "/admin/reports",
    element: (
      <Layout>
        <AdminReports />
      </Layout>
    ),
  },
  {
    path: "/admin/categories",
    element: (
      <Layout>
        <AdminCategories />
      </Layout>
    ),
  },
  {
    path: "/admin/moderation",
    element: (
      <Layout>
        <AdminModeration />
      </Layout>
    ),
  },
  {
    path: "/admin/analytics-dashboard",
    element: (
      <Layout>
        <AdminAnalytics />
      </Layout>
    ),
  },
  {
    path: "/admin/settings",
    element: (
      <Layout>
        <AdminSettings />
      </Layout>
    ),
  },
  {
    path: "/admin/logs",
    element: (
      <Layout>
        <AdminLogs />
      </Layout>
    ),
  },
  {
    path: "/admin/coupons",
    element: (
      <Layout>
        <AdminCoupons />
      </Layout>
    ),
  },
  {
    path: "/admin/shipping",
    element: (
      <Layout>
        <AdminShipping />
      </Layout>
    ),
  },

  // Auth pages
  {
    path: "/login",
    element: <Auth />,
  },
  {
    path: "/auth",
    element: <Auth />,
  },
  {
    path: "/register",
    element: <Auth />,
  },
  {
    path: "/auth/callback",
    element: <AuthCallback />,
  },
  {
    path: "/auth/v1/callback",
    element: <AuthCallback />,
  },
  {
    path: "/auth/v1/verify",
    element: <AuthCallback />,
  },
  {
    path: "/auth/v1/authorize",
    element: <AuthCallback />,
  },
  {
    path: "/change-password",
    element: (
      <Layout>
        <ChangePassword />
      </Layout>
    ),
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },
  {
    path: "/onboarding",
    element: (
      <ProtectedRoute skipOnboardingCheck={true}>
        <Onboarding />
      </ProtectedRoute>
    ),
  },

  // Information pages
  {
    path: "/about",
    element: (
      <Layout>
        <AboutUs />
      </Layout>
    ),
  },
  {
    path: "/contact",
    element: (
      <Layout>
        <Contact />
      </Layout>
    ),
  },
  {
    path: "/help",
    element: (
      <Layout>
        <HelpAndSupportCenter />
      </Layout>
    ),
  },
  {
    path: "/privacy",
    element: (
      <Layout>
        <PrivacyPolicy />
      </Layout>
    ),
  },
  {
    path: "/terms",
    element: (
      <Layout>
        <TermsOfService />
      </Layout>
    ),
  },
  {
    path: "/accessibility",
    element: (
      <Layout>
        <Accessibility />
      </Layout>
    ),
  },
  {
    path: "/shipping",
    element: (
      <Layout>
        <ShippingInformation />
      </Layout>
    ),
  },
  {
    path: "/returns",
    element: (
      <Layout>
        <ReturnAndRefundPolicy />
      </Layout>
    ),
  },
  {
    path: "/careers",
    element: (
      <Layout>
        <Careers />
      </Layout>
    ),
  },
  {
    path: "/press",
    element: (
      <Layout>
        <PressAndMedia />
      </Layout>
    ),
  },
  {
    path: "/investors",
    element: (
      <Layout>
        <InvestorRelations />
      </Layout>
    ),
  },
  {
    path: "/industries",
    element: (
      <Layout>
        <Industries />
      </Layout>
    ),
  },
  {
    path: "/artisans",
    element: (
      <Layout>
        <Artisans />
      </Layout>
    ),
  },
  {
    path: "/brands",
    element: (
      <Layout>
        <BrandPagesAndManufacturerHub />
      </Layout>
    ),
  },
  {
    path: "/rewards",
    element: (
      <Layout>
        <OnsiteCurrencyAndRewards />
      </Layout>
    ),
  },
  {
    path: "/forum",
    element: (
      <Layout>
        <CommunityForum />
      </Layout>
    ),
  },
  {
    path: "/blog",
    element: (
      <Layout>
        <Blog />
      </Layout>
    ),
  },

  // Legal & Policy pages
  {
    path: "/cookies",
    element: (
      <Layout>
        <CookiePolicy />
      </Layout>
    ),
  },
  {
    path: "/seller-policy",
    element: (
      <Layout>
        <SellerPolicy />
      </Layout>
    ),
  },
  {
    path: "/buyer-protection",
    element: (
      <Layout>
        <BuyerProtection />
      </Layout>
    ),
  },
  {
    path: "/community-guidelines",
    element: (
      <Layout>
        <CommunityGuidelines />
      </Layout>
    ),
  },
  {
    path: "/security",
    element: (
      <Layout>
        <Security />
      </Layout>
    ),
  },
  {
    path: "/gdpr",
    element: (
      <Layout>
        <GDPR />
      </Layout>
    ),
  },
  {
    path: "/dmca",
    element: (
      <Layout>
        <DMCA />
      </Layout>
    ),
  },
  {
    path: "/how-it-works",
    element: (
      <Layout>
        <HowItWorks />
      </Layout>
    ),
  },
  {
    path: "/advertise",
    element: (
      <Layout>
        <Advertise />
      </Layout>
    ),
  },
  {
    path: "/copyright",
    element: (
      <Layout>
        <Copyright />
      </Layout>
    ),
  },

  // Dispute resolution
  {
    path: "/disputes",
    element: (
      <Layout>
        <DisputeResolution />
      </Layout>
    ),
  },

  // Appeals
  {
    path: "/appeals",
    element: (
      <Layout>
        <Appeals />
      </Layout>
    ),
  },

  // Create pages (must be before catch-all username route)
  {
    path: "/create-post",
    element: (
      <Layout>
        <CreatePost />
      </Layout>
    ),
  },
  {
    path: "/create-product",
    element: (
      <Layout>
        <CreateProduct />
      </Layout>
    ),
  },

  // Vanity URL for user profiles (must be last to avoid conflicts)
  // This catches /:username routes like /cooyta
  {
    path: "/:username",
    element: (
      <Layout>
        <UserProfile />
      </Layout>
    ),
  },

  // Catch-all for 404
  {
    path: "*",
    element: <NotFound />,
  },
]);
