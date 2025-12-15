// Comprehensive Zod validation schemas for all forms
import { z } from 'zod'

// User Registration & Profile
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be less than 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  displayName: z.string()
    .min(1, 'Display name is required')
    .max(50, 'Display name must be less than 50 characters'),
})

export const profileUpdateSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  avatarUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
})

// Product Forms
export const productSchema = z.object({
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(5000, 'Description must be less than 5000 characters'),
  price: z.number()
    .positive('Price must be greater than 0')
    .max(1000000, 'Price is too high'),
  currency: z.string().default('USD'),
  category: z.string().min(1, 'Category is required'),
  subcategory: z.string().optional(),
  stockQuantity: z.number()
    .int('Stock must be an integer')
    .min(0, 'Stock cannot be negative')
    .default(0),
  images: z.array(z.string().url('Invalid image URL'))
    .min(1, 'At least one image is required')
    .max(10, 'Maximum 10 images allowed'),
  isAvailable: z.boolean().default(true),
  type: z.enum(['physical', 'digital', 'service']).default('physical'),
})

// Checkout & Shipping
export const shippingAddressSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  email: z.string().email('Invalid email address'),
  phone: z.string()
    .regex(/^\+?[\d\s-()]+$/, 'Invalid phone number')
    .min(10, 'Phone number is too short'),
  address: z.string().min(5, 'Address is required').max(200),
  city: z.string().min(1, 'City is required').max(100),
  state: z.string().min(1, 'State is required').max(100),
  zipCode: z.string()
    .regex(/^[\d-]+$/, 'Invalid ZIP code')
    .min(5, 'ZIP code is too short')
    .max(10, 'ZIP code is too long'),
  country: z.string().min(2, 'Country is required').max(2).default('US'),
})

export const checkoutSchema = z.object({
  shippingAddress: shippingAddressSchema,
  billingAddress: shippingAddressSchema.optional(),
  billingSameAsShipping: z.boolean().default(true),
  paymentMethod: z.enum(['card', 'paypal', 'bank_transfer']).default('card'),
  discountCode: z.string().optional(),
})

// Post Creation
export const postSchema = z.object({
  content: z.string()
    .min(1, 'Content is required')
    .max(5000, 'Content is too long'),
  images: z.array(z.string().url('Invalid image URL'))
    .max(10, 'Maximum 10 images allowed')
    .optional(),
  tags: z.array(z.string().max(50))
    .max(10, 'Maximum 10 tags allowed')
    .optional(),
  categoryPath: z.array(z.string()).optional(),
})

// Auction Creation
export const auctionSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  startPrice: z.number()
    .positive('Start price must be greater than 0')
    .max(1000000, 'Price is too high'),
  minIncrement: z.number()
    .positive('Minimum increment must be greater than 0')
    .max(100000, 'Increment is too high'),
  startTime: z.date().optional(),
  endTime: z.date()
    .refine((date) => date > new Date(), 'End time must be in the future'),
})

// Service Request
export const serviceRequestSchema = z.object({
  serviceId: z.string().uuid('Invalid service ID').optional(),
  description: z.string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description is too long'),
  budget: z.number()
    .positive('Budget must be greater than 0')
    .max(100000, 'Budget is too high'),
  deadline: z.date()
    .refine((date) => date > new Date(), 'Deadline must be in the future'),
  attachments: z.array(z.string().url('Invalid attachment URL')).optional(),
})

// Service Offer
export const serviceOfferSchema = z.object({
  requestId: z.string().uuid('Invalid request ID'),
  priceOffer: z.number()
    .positive('Price offer must be greater than 0')
    .max(100000, 'Price is too high'),
  deliveryDays: z.number()
    .int('Delivery days must be an integer')
    .positive('Delivery days must be greater than 0')
    .max(365, 'Delivery time is too long'),
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(1000, 'Message is too long'),
})

// Review
export const reviewSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  rating: z.number()
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
  content: z.string()
    .min(10, 'Review must be at least 10 characters')
    .max(1000, 'Review is too long'),
  images: z.array(z.string().url('Invalid image URL'))
    .max(5, 'Maximum 5 images allowed')
    .optional(),
})

// Message
export const messageSchema = z.object({
  conversationId: z.string().uuid('Invalid conversation ID'),
  content: z.string()
    .min(1, 'Message cannot be empty')
    .max(5000, 'Message is too long'),
  attachments: z.array(z.string().url('Invalid attachment URL')).optional(),
})

// Search
export const searchSchema = z.object({
  query: z.string().max(200, 'Search query is too long'),
  category: z.string().optional(),
  minPrice: z.number().min(0).optional(),
  maxPrice: z.number().min(0).optional(),
  sortBy: z.enum(['relevance', 'price_asc', 'price_desc', 'newest', 'rating']).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
})

// Admin Actions
export const adminBanUserSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  reason: z.string().max(500).optional(),
})

export const adminRemovePostSchema = z.object({
  postId: z.string().uuid('Invalid post ID'),
  reason: z.string().max(500).optional(),
})

// Type exports for TypeScript
export type RegisterInput = z.infer<typeof registerSchema>
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>
export type ProductInput = z.infer<typeof productSchema>
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>
export type CheckoutInput = z.infer<typeof checkoutSchema>
export type PostInput = z.infer<typeof postSchema>
export type AuctionInput = z.infer<typeof auctionSchema>
export type ServiceRequestInput = z.infer<typeof serviceRequestSchema>
export type ServiceOfferInput = z.infer<typeof serviceOfferSchema>
export type ReviewInput = z.infer<typeof reviewSchema>
export type MessageInput = z.infer<typeof messageSchema>
export type SearchInput = z.infer<typeof searchSchema>

