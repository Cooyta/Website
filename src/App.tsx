// src/App.tsx

import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { Layout } from "@/components/Layout";

const Home = lazy(() => import("./pages/Home"));
const Feed = lazy(() => import("./pages/Feed"));
const Explore = lazy(() => import("./pages/Explore"));
const CategoriesPage = lazy(() => import("./pages/CategoriesPage"));
const SubCategoriesPage = lazy(() => import("./pages/SubCategoriesPage"));
const CategoryProductsPage = lazy(() => import("./pages/CategoryProductsPage"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const SellerProfile = lazy(() => import("./pages/SellerProfile"));
const PostDetail = lazy(() => import("./pages/PostDetail"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Messages = lazy(() => import("./pages/Messages"));
const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const UserAccount = lazy(() => import("./pages/account/UserAccount"));
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const NotFound = lazy(() => import("./pages/NotFound"));

export const router = createBrowserRouter([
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
    path:
      "/categories/:categoryName/:subCategoryName/:segmentName?/:subsegmentName?",
    element: (
      <Layout>
        <CategoryProductsPage />
      </Layout>
    ),
  },
  {
    path: "/product/:productSlug",
    element: (
      <Layout>
        <ProductDetail />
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
    path: "/post/:postId",
    element: (
      <Layout>
        <PostDetail />
      </Layout>
    ),
  },
  {
    path: "/notifications",
    element: (
      <Layout>
        <Notifications />
      </Layout>
    ),
  },
  {
    path: "/messages",
    element: (
      <Layout>
        <Messages />
      </Layout>
    ),
  },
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
    path: "/account",
    element: (
      <Layout>
        <UserAccount />
      </Layout>
    ),
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
