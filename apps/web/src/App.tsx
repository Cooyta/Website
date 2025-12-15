import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { CartProvider } from "./contexts/CartContext";
import { UserProvider } from "./contexts/UserContext";
import { ViewedItemsProvider } from "./contexts/ViewedItemsContext";
import { WishlistProvider } from "./contexts/WishlistContext";
import { NotificationsProvider } from "./contexts/NotificationsContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ResolutionProvider } from "./contexts/ResolutionContext";
import { LikesProvider } from "./contexts/LikesContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Header } from "./components/Header";
import { LeftSidebar } from "./components/LeftSidebar";
import { RightSidebar } from "./components/RightSidebar";
import { MobileNavigation } from "./components/MobileNavigation";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AdminProtectedRoute } from "./components/AdminProtectedRoute";
// Lazy load page components for code splitting
const Home = lazy(() => import("./pages/Home"));
const Search = lazy(() => import("./pages/Search"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const PostDetail = lazy(() => import("./pages/PostDetail"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const SellerOrderManagement = lazy(() => import("./pages/SellerOrderManagement"));
const SellerDashboard = lazy(() => import("./pages/SellerDashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const Seller = lazy(() => import("./pages/Seller"));
const SellerProfile = lazy(() => import("./pages/SellerProfile"));
const Auth = lazy(() => import("./pages/Auth"));
const Admin = lazy(() => import("./pages/Admin"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const GroupsAndCommunities = lazy(() => import("./pages/GroupsAndCommunities"));
const OrderTrackingAndHistory = lazy(() => import("./pages/OrderTrackingAndHistory"));
const OnsiteCurrencyAndRewards = lazy(() => import("./pages/OnsiteCurrencyAndRewards"));
const BrandPagesAndManufacturerHub = lazy(() => import("./pages/BrandPagesAndManufacturerHub"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const InvestorRelations = lazy(() => import("./pages/InvestorRelations"));
const PressAndMedia = lazy(() => import("./pages/PressAndMedia"));
const Careers = lazy(() => import("./pages/Careers"));
const HelpAndSupportCenter = lazy(() => import("./pages/HelpAndSupportCenter"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const ReturnAndRefundPolicy = lazy(() => import("./pages/ReturnAndRefundPolicy"));
const ShippingInformation = lazy(() => import("./pages/ShippingInformation"));
const Industries = lazy(() => import("./pages/Industries"));
const Artisans = lazy(() => import("./pages/Artisans"));
const Events = lazy(() => import("./pages/Events"));
const CommunityForum = lazy(() => import("./pages/CommunityForum"));
const Blog = lazy(() => import("./pages/Blog"));
const AdminAuth = lazy(() => import("./pages/AdminAuth"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Explore = lazy(() => import("./pages/Explore"));
const Feed = lazy(() => import("./pages/Feed"));
const Discounts = lazy(() => import("./pages/Discounts"));
const Messages = lazy(() => import("./pages/Messages"));
const Auctions = lazy(() => import("./pages/Auctions"));
const Services = lazy(() => import("./pages/Services"));
const ServiceRequests = lazy(() => import("./pages/ServiceRequests"));
const AnalyticsDashboard = lazy(() => import("./pages/AnalyticsDashboard"));
import { useResolution } from "./contexts/ResolutionContext";
import { useEffect } from "react";

const AppRoutes = () => {
  const location = useLocation();
  const { isMobile, isTablet } = useResolution();
  const showSidebars = location.pathname !== '/auth' && location.pathname !== '/admin-auth' && !isMobile;



  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {showSidebars && <Header />}
      <SidebarProvider defaultOpen={!isMobile}>
        <div
          className="flex flex-1 overflow-hidden relative"
          style={{
            marginTop: showSidebars ? '4rem' : '0'
          }}
        >
          {showSidebars && (
            <aside className={`${isTablet ? 'w-[15%]' : 'w-[17%]'} flex-shrink-0 overflow-hidden border-r bg-sidebar flex flex-col`} style={{ maxHeight: 'calc(100vh - 4rem)' }}>
              <LeftSidebar />
            </aside>
          )}
          <main className="flex-1 overflow-y-auto overflow-x-hidden" style={{ width: showSidebars ? (isTablet ? '70%' : '63%') : '100%', maxHeight: 'calc(100vh - 4rem)' }}>
            <div className="container mx-auto p-4 max-w-7xl">
              <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>}>
                <Routes>
                <Route path="/auth" element={<Auth />} />
                <Route path="/" element={<Home />} />
                <Route path="/feed" element={<Feed />} />
                <Route path="/explore" element={<Explore />} />
                <Route path="/discounts" element={<Discounts />} />
                <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
                <Route path="/auctions" element={<Auctions />} />
                <Route path="/services" element={<Services />} />
                <Route path="/service-requests" element={<ProtectedRoute><ServiceRequests /></ProtectedRoute>} />
                <Route path="/analytics" element={<AnalyticsDashboard />} />
                <Route path="/search" element={<Search />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/post/:id" element={<PostDetail />} />
                 <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
                 <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                 <Route path="/order-confirmation/:id" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>} />
                 <Route path="/profile/:id?" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/seller-profile/:id" element={<SellerProfile />} />
                 <Route path="/seller" element={<ProtectedRoute><Seller /></ProtectedRoute>} />
                 <Route path="/seller/dashboard" element={<ProtectedRoute><SellerDashboard /></ProtectedRoute>} />
                 <Route path="/seller/orders" element={<ProtectedRoute><SellerOrderManagement /></ProtectedRoute>} />
                 <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
                <Route path="/change-password" element={<ChangePassword />} />
                <Route path="/groups-and-communities" element={<ProtectedRoute><GroupsAndCommunities /></ProtectedRoute>} />
                <Route path="/order-tracking-and-history" element={<ProtectedRoute><OrderTrackingAndHistory /></ProtectedRoute>} />
                <Route path="/onsite-currency-and-rewards" element={<ProtectedRoute><OnsiteCurrencyAndRewards /></ProtectedRoute>} />
                <Route path="/brand-pages-and-manufacturer-hub" element={<ProtectedRoute><BrandPagesAndManufacturerHub /></ProtectedRoute>} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/investor-relations" element={<InvestorRelations />} />
                <Route path="/press-and-media" element={<PressAndMedia />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/help-and-support-center" element={<HelpAndSupportCenter />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/return-and-refund-policy" element={<ReturnAndRefundPolicy />} />
                <Route path="/shipping-information" element={<ShippingInformation />} />
                <Route path="/industries" element={<Industries />} />
                <Route path="/artisans" element={<Artisans />} />
                <Route path="/events" element={<Events />} />
                <Route path="/community-forum" element={<CommunityForum />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/admin-auth" element={<AdminAuth />} />
                <Route
                  path="/admin-dashboard"
                  element={
                    <AdminProtectedRoute>
                      <AdminDashboard />
                    </AdminProtectedRoute>
                  }
                />
                {/* Dynamic routes - must come last */}
                <Route path="/:profileName/:itemName" element={<ProductDetail />} />
                <Route path="/:profileName" element={<Profile />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              </Suspense>
            </div>
          </main>
          {showSidebars && (
            <aside className={`${isTablet ? 'w-[15%]' : 'w-[20%]'} flex-shrink-0 overflow-hidden border-l bg-sidebar flex flex-col`} style={{ maxHeight: 'calc(100vh - 4rem)' }}>
              <RightSidebar />
            </aside>
          )}
        </div>
      </SidebarProvider>
      <MobileNavigation />
    </div>
  );
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error instanceof Error && error.message.includes('4')) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <ResolutionProvider>
            <BrowserRouter>
              <AuthProvider>
                <UserProvider>
                  <LikesProvider>
                    <NotificationsProvider>
                      <CartProvider>
                        <WishlistProvider>
                          <ViewedItemsProvider>
                            <Toaster />
                            <Sonner />
                            <ErrorBoundary>
                              <AppRoutes />
                            </ErrorBoundary>
                          </ViewedItemsProvider>
                        </WishlistProvider>
                      </CartProvider>
                    </NotificationsProvider>
                  </LikesProvider>
                </UserProvider>
              </AuthProvider>
            </BrowserRouter>
          </ResolutionProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
