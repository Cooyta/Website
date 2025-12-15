export interface Seller {
  id: string;
  name: string;
  username: string;
  avatar: string;
  rating: number;
  followers: number;
  verified: boolean;
  bio?: string;
  joinedDate?: string;
  totalSales?: number;
  responseTime?: string;
  isFollowed?: boolean;
  location?: string;
  theme?: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface Product {
  id: string;
  title: string;
  price: number;
  image: string;
  seller: Seller;
  category: string;
  likes: number;
  views: number;
  quality: string;
  description: string;
  tags: string[];
  saleType: "selling" | "bidding" | "negotiable";
  listedDate: string;
  distance?: number;
}

export interface CategoryTree {
  name: string;
  categories: {
    name: string;
    subcategories: string[];
  }[];
}

import { Heart, MessageCircle, Share2, ShoppingBag } from "lucide-react";
import { categoryTree as importedCategoryTree } from "./categoryTree";

export const categoryTree = importedCategoryTree;

// Sellers
export const mockSellers = [
  { id: 1, name: "WoodCraft Studio", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop", rating: 4.8, theme: "earthy" },
  { id: 2, name: "TechGear", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop", rating: 4.9, theme: "modern" },
  { id: 3, name: "Artisan Pottery", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop", rating: 4.7, theme: "artistic" },
  { id: 4, name: "AudioPro", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop", rating: 4.5, theme: "sleek" },
  { id: 5, name: "Leather Works", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop", rating: 4.9, theme: "luxury" },
  { id: 6, name: "SmartHome", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop", rating: 4.6, theme: "tech" },
  { id: 7, name: "TimeClass", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop", rating: 4.8, theme: "elegant" },
  { id: 8, name: "Boho Crafts", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop", rating: 4.7, theme: "bohemian" },
  { id: 9, name: "Urban Style", avatar: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=100&h=100&fit=crop", rating: 4.6, theme: "urban" },
  { id: 10, name: "Eco Living", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop", rating: 4.8, theme: "natural" },
  { id: 11, name: "Digital Zone", avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=100&h=100&fit=crop", rating: 4.7, theme: "digital" },
  { id: 12, name: "Fashion Forward", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&h=100&fit=crop", rating: 4.9, theme: "fashion" },
  { id: 13, name: "Home Essentials", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop", rating: 4.5, theme: "minimal" },
  { id: 14, name: "Beauty Hub", avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop", rating: 4.8, theme: "beauty" },
  { id: 15, name: "Tech Innovators", avatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=100&h=100&fit=crop", rating: 4.6, theme: "futuristic" },
  { id: 16, name: "Vintage Finds", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop", rating: 4.7, theme: "vintage" },
  { id: 17, name: "Modern Living", avatar: "https://images.unsplash.com/photo-1488161628813-04466f872be2?w=100&h=100&fit=crop", rating: 4.9, theme: "contemporary" },
  { id: 18, name: "Gadget World", avatar: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=100&h=100&fit=crop", rating: 4.8, theme: "gadget" },
  { id: 19, name: "Style Maven", avatar: "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=100&h=100&fit=crop", rating: 4.5, theme: "chic" },
  { id: 20, name: "Artisan Collective", avatar: "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=100&h=100&fit=crop", rating: 4.7, theme: "artisan" },
];

export const mockProducts = [
  // Tech Products (20)
  { id: 1, title: "Smartwatch Pro X", price: 199, category: "Tech", subcategory: "Wearables", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop", rating: 4.5, reviews: 892, description: "Advanced smartwatch with health tracking, GPS, and 7-day battery life.", seller: "TechGear", sellerId: 2, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 1567, sellerRating: 4.9 },
  { id: 2, title: "Wireless Headphones", price: 149, category: "Tech", subcategory: "Audio", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop", rating: 4.6, reviews: 456, description: "Premium wireless headphones with active noise cancellation.", seller: "AudioPro", sellerId: 4, inStock: true, quality: "new", saleType: "bidding", discount: 10, qtySold: 892, sellerRating: 4.5 },
  { id: 3, title: "4K Webcam", price: 89, category: "Tech", subcategory: "Accessories", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop", rating: 4.4, reviews: 234, description: "Crystal clear 4K video quality for streaming and meetings.", seller: "Digital Zone", sellerId: 11, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 456, sellerRating: 4.7 },
  { id: 4, title: "Mechanical Keyboard", price: 129, category: "Tech", subcategory: "Accessories", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&h=800&fit=crop", rating: 4.8, reviews: 678, description: "RGB mechanical keyboard with custom switches.", seller: "Gadget World", sellerId: 18, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 789, sellerRating: 4.8 },
  { id: 5, title: "Wireless Mouse", price: 59, category: "Tech", subcategory: "Accessories", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop", rating: 4.5, reviews: 345, description: "Ergonomic wireless mouse with precision tracking.", seller: "Tech Innovators", sellerId: 15, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 567, sellerRating: 4.6 },
  { id: 6, title: "USB-C Hub", price: 45, category: "Tech", subcategory: "Accessories", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&h=800&fit=crop", rating: 4.3, reviews: 189, description: "Multi-port USB-C hub with HDMI and card reader.", seller: "Digital Zone", sellerId: 11, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 234, sellerRating: 4.7 },
  { id: 7, title: "Portable SSD 1TB", price: 119, category: "Tech", subcategory: "Storage", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=800&h=800&fit=crop", rating: 4.7, reviews: 567, description: "Ultra-fast portable SSD with 1TB storage.", seller: "TechGear", sellerId: 2, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 892, sellerRating: 4.9 },
  { id: 8, title: "Wireless Charger", price: 35, category: "Tech", subcategory: "Accessories", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1591290619762-0c5fd2b8b586?w=800&h=800&fit=crop", rating: 4.4, reviews: 278, description: "Fast wireless charging pad for all devices.", seller: "SmartHome", sellerId: 6, inStock: true, quality: "new", saleType: "selling", discount: 25, qtySold: 445, sellerRating: 4.6 },
  { id: 9, title: "Bluetooth Speaker", price: 79, category: "Tech", subcategory: "Audio", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&h=800&fit=crop", rating: 4.6, reviews: 423, description: "Portable Bluetooth speaker with 360° sound.", seller: "AudioPro", sellerId: 4, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 678, sellerRating: 4.5 },
  { id: 10, title: "Laptop Stand", price: 49, category: "Tech", subcategory: "Accessories", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop", rating: 4.5, reviews: 312, description: "Adjustable aluminum laptop stand for better ergonomics.", seller: "Gadget World", sellerId: 18, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 534, sellerRating: 4.8 },
  { id: 11, title: "Gaming Mouse Pad", price: 29, category: "Tech", subcategory: "Accessories", material: "Fabric", type: "Professional", image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&h=800&fit=crop", rating: 4.3, reviews: 198, description: "Large RGB gaming mouse pad with smooth surface.", seller: "Tech Innovators", sellerId: 15, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 345, sellerRating: 4.6 },
  { id: 12, title: "Phone Stand", price: 19, category: "Tech", subcategory: "Accessories", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop", rating: 4.2, reviews: 156, description: "Adjustable phone stand for desk or bedside.", seller: "Digital Zone", sellerId: 11, inStock: true, quality: "new", saleType: "selling", discount: 30, qtySold: 267, sellerRating: 4.7 },
  { id: 13, title: "Cable Organizer Set", price: 15, category: "Tech", subcategory: "Accessories", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&h=800&fit=crop", rating: 4.4, reviews: 423, description: "Complete cable management solution.", seller: "SmartHome", sellerId: 6, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 892, sellerRating: 4.6 },
  { id: 14, title: "Screen Protector", price: 12, category: "Tech", subcategory: "Accessories", material: "Glass", type: "Professional", image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop", rating: 4.5, reviews: 567, description: "Tempered glass screen protector with oleophobic coating.", seller: "TechGear", sellerId: 2, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 1234, sellerRating: 4.9 },
  { id: 15, title: "USB Flash Drive 128GB", price: 25, category: "Tech", subcategory: "Storage", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=800&h=800&fit=crop", rating: 4.3, reviews: 289, description: "High-speed USB 3.0 flash drive.", seller: "Digital Zone", sellerId: 11, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 678, sellerRating: 4.7 },
  { id: 16, title: "Tablet Case", price: 39, category: "Tech", subcategory: "Accessories", material: "Leather", type: "Professional", image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop", rating: 4.6, reviews: 234, description: "Premium leather tablet case with stand.", seller: "Leather Works", sellerId: 5, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 445, sellerRating: 4.9 },
  { id: 17, title: "Webcam Cover", price: 8, category: "Tech", subcategory: "Accessories", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop", rating: 4.4, reviews: 678, description: "Privacy protection webcam cover slider.", seller: "Tech Innovators", sellerId: 15, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 1567, sellerRating: 4.6 },
  { id: 18, title: "Power Bank 20000mAh", price: 45, category: "Tech", subcategory: "Accessories", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1609592875107-0faf0c4c5c5f?w=800&h=800&fit=crop", rating: 4.7, reviews: 489, description: "High-capacity power bank with fast charging.", seller: "Gadget World", sellerId: 18, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 892, sellerRating: 4.8 },
  { id: 19, title: "HDMI Cable 4K", price: 16, category: "Tech", subcategory: "Accessories", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&h=800&fit=crop", rating: 4.5, reviews: 345, description: "Premium 4K HDMI cable with gold connectors.", seller: "Digital Zone", sellerId: 11, inStock: true, quality: "new", saleType: "selling", discount: 25, qtySold: 1123, sellerRating: 4.7 },
  { id: 20, title: "Smart Ring", price: 299, category: "Tech", subcategory: "Wearables", material: "Titanium", type: "Professional", image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=800&h=800&fit=crop", rating: 4.8, reviews: 156, description: "Smart ring with health tracking and NFC payments.", seller: "TechGear", sellerId: 2, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 234, sellerRating: 4.9 },

  // Fashion Products (20)
  { id: 21, title: "Leather Tote Bag", price: 125, category: "Fashion", subcategory: "Bags", material: "Leather", type: "Handmade", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&h=800&fit=crop", rating: 4.9, reviews: 234, description: "Handcrafted genuine leather tote bag.", seller: "Leather Works", sellerId: 5, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 678, sellerRating: 4.9 },
  { id: 22, title: "Minimalist Watch", price: 169, category: "Fashion", subcategory: "Watches", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&h=800&fit=crop", rating: 4.7, reviews: 341, description: "Elegant minimalist watch with sapphire crystal.", seller: "TimeClass", sellerId: 7, inStock: false, quality: "like-new", saleType: "negotiable", discount: 30, qtySold: 223, sellerRating: 4.8 },
  { id: 23, title: "Designer Sunglasses", price: 189, category: "Fashion", subcategory: "Accessories", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=800&fit=crop", rating: 4.8, reviews: 456, description: "UV protection designer sunglasses.", seller: "Fashion Forward", sellerId: 12, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 534, sellerRating: 4.9 },
  { id: 24, title: "Silk Scarf", price: 79, category: "Fashion", subcategory: "Accessories", material: "Silk", type: "Handmade", image: "https://images.unsplash.com/photo-1601924638867-2a5fda16e87f?w=800&h=800&fit=crop", rating: 4.6, reviews: 189, description: "Hand-painted silk scarf with unique patterns.", seller: "Artisan Collective", sellerId: 20, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 345, sellerRating: 4.7 },
  { id: 25, title: "Leather Belt", price: 59, category: "Fashion", subcategory: "Accessories", material: "Leather", type: "Handmade", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop", rating: 4.7, reviews: 267, description: "Full-grain leather belt with brass buckle.", seller: "Leather Works", sellerId: 5, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 456, sellerRating: 4.9 },
  { id: 26, title: "Wool Beanie", price: 35, category: "Fashion", subcategory: "Hats", material: "Wool", type: "Handmade", image: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800&h=800&fit=crop", rating: 4.5, reviews: 178, description: "Hand-knitted wool beanie for winter.", seller: "Boho Crafts", sellerId: 8, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 289, sellerRating: 4.7 },
  { id: 27, title: "Canvas Sneakers", price: 69, category: "Fashion", subcategory: "Shoes", material: "Canvas", type: "Professional", image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&h=800&fit=crop", rating: 4.4, reviews: 423, description: "Comfortable canvas sneakers for everyday wear.", seller: "Urban Style", sellerId: 9, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 892, sellerRating: 4.6 },
  { id: 28, title: "Crossbody Bag", price: 95, category: "Fashion", subcategory: "Bags", material: "Leather", type: "Handmade", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&h=800&fit=crop", rating: 4.8, reviews: 312, description: "Compact crossbody bag with adjustable strap.", seller: "Leather Works", sellerId: 5, inStock: true, quality: "new", saleType: "selling", discount: 25, qtySold: 567, sellerRating: 4.9 },
  { id: 29, title: "Gold Necklace", price: 149, category: "Fashion", subcategory: "Jewelry", material: "Gold", type: "Professional", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=800&fit=crop", rating: 4.9, reviews: 234, description: "14K gold plated necklace with pendant.", seller: "Style Maven", sellerId: 19, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 445, sellerRating: 4.5 },
  { id: 30, title: "Leather Wallet", price: 45, category: "Fashion", subcategory: "Accessories", material: "Leather", type: "Handmade", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&h=800&fit=crop", rating: 4.6, reviews: 489, description: "Slim leather wallet with RFID protection.", seller: "Leather Works", sellerId: 5, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 1234, sellerRating: 4.9 },
  { id: 31, title: "Cotton T-Shirt", price: 29, category: "Fashion", subcategory: "Clothing", material: "Cotton", type: "Professional", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=800&fit=crop", rating: 4.5, reviews: 678, description: "Premium organic cotton t-shirt.", seller: "Fashion Forward", sellerId: 12, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 1567, sellerRating: 4.9 },
  { id: 32, title: "Denim Jeans", price: 89, category: "Fashion", subcategory: "Clothing", material: "Denim", type: "Professional", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&h=800&fit=crop", rating: 4.7, reviews: 345, description: "Classic fit denim jeans with stretch.", seller: "Urban Style", sellerId: 9, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 892, sellerRating: 4.6 },
  { id: 33, title: "Fedora Hat", price: 55, category: "Fashion", subcategory: "Hats", material: "Wool", type: "Professional", image: "https://images.unsplash.com/photo-1514327605112-b887c0e61c0a?w=800&h=800&fit=crop", rating: 4.6, reviews: 156, description: "Classic wool fedora hat.", seller: "Vintage Finds", sellerId: 16, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 234, sellerRating: 4.7 },
  { id: 34, title: "Backpack", price: 119, category: "Fashion", subcategory: "Bags", material: "Canvas", type: "Professional", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop", rating: 4.8, reviews: 423, description: "Durable canvas backpack with laptop compartment.", seller: "Urban Style", sellerId: 9, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 678, sellerRating: 4.6 },
  { id: 35, title: "Silver Earrings", price: 65, category: "Fashion", subcategory: "Jewelry", material: "Silver", type: "Handmade", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&h=800&fit=crop", rating: 4.7, reviews: 267, description: "Sterling silver drop earrings.", seller: "Artisan Collective", sellerId: 20, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 445, sellerRating: 4.7 },
  { id: 36, title: "Leather Jacket", price: 299, category: "Fashion", subcategory: "Clothing", material: "Leather", type: "Professional", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&h=800&fit=crop", rating: 4.9, reviews: 189, description: "Classic leather jacket with premium finish.", seller: "Leather Works", sellerId: 5, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 234, sellerRating: 4.9 },
  { id: 37, title: "Sports Watch", price: 149, category: "Fashion", subcategory: "Watches", material: "Rubber", type: "Professional", image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&h=800&fit=crop", rating: 4.6, reviews: 312, description: "Water-resistant sports watch with GPS.", seller: "TimeClass", sellerId: 7, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 567, sellerRating: 4.8 },
  { id: 38, title: "Hand Gloves", price: 39, category: "Fashion", subcategory: "Accessories", material: "Leather", type: "Handmade", image: "https://images.unsplash.com/photo-1520903074185-c89339814094?w=800&h=800&fit=crop", rating: 4.5, reviews: 198, description: "Soft leather gloves for winter.", seller: "Leather Works", sellerId: 5, inStock: true, quality: "new", saleType: "selling", discount: 25, qtySold: 345, sellerRating: 4.9 },
  { id: 39, title: "Fashion Ring", price: 85, category: "Fashion", subcategory: "Jewelry", material: "Gold", type: "Professional", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&h=800&fit=crop", rating: 4.8, reviews: 234, description: "Elegant gold-plated fashion ring.", seller: "Style Maven", sellerId: 19, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 456, sellerRating: 4.5 },
  { id: 40, title: "Winter Coat", price: 249, category: "Fashion", subcategory: "Clothing", material: "Wool", type: "Professional", image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&h=800&fit=crop", rating: 4.9, reviews: 156, description: "Premium wool winter coat.", seller: "Fashion Forward", sellerId: 12, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 289, sellerRating: 4.9 },

  // Home Products (20)
  { id: 41, title: "Handmade Wooden Chair", price: 89, category: "Home", subcategory: "Furniture", material: "Wood", type: "Handmade", image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=800&h=800&fit=crop", rating: 4.7, reviews: 124, description: "Eco-friendly handmade chair built from reclaimed wood.", seller: "WoodCraft Studio", sellerId: 1, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 234, sellerRating: 4.8 },
  { id: 42, title: "Ceramic Vase Set", price: 45, category: "Home", subcategory: "Decor", material: "Ceramic", type: "Handmade", image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800&h=800&fit=crop", rating: 4.8, reviews: 67, description: "Beautiful set of 3 handcrafted ceramic vases.", seller: "Artisan Pottery", sellerId: 3, inStock: true, quality: "new", saleType: "negotiable", discount: 25, qtySold: 456, sellerRating: 4.7 },
  { id: 43, title: "Smart LED Lamp", price: 79, category: "Home", subcategory: "Lighting", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&h=800&fit=crop", rating: 4.4, reviews: 178, description: "Voice-controlled smart lamp with adjustable brightness.", seller: "SmartHome", sellerId: 6, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 445, sellerRating: 4.6 },
  { id: 44, title: "Macrame Wall Hanging", price: 55, category: "Home", subcategory: "Decor", material: "Cotton", type: "Handmade", image: "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=800&h=800&fit=crop", rating: 4.8, reviews: 89, description: "Boho-style macrame wall hanging.", seller: "Boho Crafts", sellerId: 8, inStock: true, quality: "new", saleType: "selling", discount: 12, qtySold: 156, sellerRating: 4.7 },
  { id: 45, title: "Bamboo Storage Basket", price: 35, category: "Home", subcategory: "Storage", material: "Bamboo", type: "Handmade", image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&h=800&fit=crop", rating: 4.6, reviews: 234, description: "Eco-friendly bamboo storage basket.", seller: "Eco Living", sellerId: 10, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 567, sellerRating: 4.8 },
  { id: 46, title: "Throw Pillow Set", price: 49, category: "Home", subcategory: "Textiles", material: "Cotton", type: "Handmade", image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&h=800&fit=crop", rating: 4.7, reviews: 312, description: "Set of 4 decorative throw pillows.", seller: "Modern Living", sellerId: 17, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 892, sellerRating: 4.9 },
  { id: 47, title: "Coffee Table", price: 189, category: "Home", subcategory: "Furniture", material: "Wood", type: "Professional", image: "https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=800&h=800&fit=crop", rating: 4.8, reviews: 156, description: "Modern coffee table with storage.", seller: "WoodCraft Studio", sellerId: 1, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 345, sellerRating: 4.8 },
  { id: 48, title: "Wall Clock", price: 65, category: "Home", subcategory: "Decor", material: "Metal", type: "Professional", image: "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&h=800&fit=crop", rating: 4.5, reviews: 198, description: "Silent wall clock with minimalist design.", seller: "Modern Living", sellerId: 17, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 456, sellerRating: 4.9 },
  { id: 49, title: "Area Rug", price: 129, category: "Home", subcategory: "Textiles", material: "Wool", type: "Handmade", image: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=800&h=800&fit=crop", rating: 4.9, reviews: 267, description: "Hand-woven wool area rug.", seller: "Boho Crafts", sellerId: 8, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 234, sellerRating: 4.7 },
  { id: 50, title: "Desk Organizer", price: 39, category: "Home", subcategory: "Storage", material: "Wood", type: "Handmade", image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800&h=800&fit=crop", rating: 4.6, reviews: 189, description: "Handcrafted wooden desk organizer.", seller: "WoodCraft Studio", sellerId: 1, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 678, sellerRating: 4.8 },
  { id: 51, title: "Pendant Light", price: 95, category: "Home", subcategory: "Lighting", material: "Glass", type: "Professional", image: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=800&h=800&fit=crop", rating: 4.7, reviews: 223, description: "Modern glass pendant light.", seller: "SmartHome", sellerId: 6, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 445, sellerRating: 4.6 },
  { id: 52, title: "Picture Frame Set", price: 45, category: "Home", subcategory: "Decor", material: "Wood", type: "Professional", image: "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=800&h=800&fit=crop", rating: 4.5, reviews: 312, description: "Set of 5 wooden picture frames.", seller: "Home Essentials", sellerId: 13, inStock: true, quality: "new", saleType: "selling", discount: 25, qtySold: 892, sellerRating: 4.5 },
  { id: 53, title: "Candle Holder Set", price: 35, category: "Home", subcategory: "Decor", material: "Metal", type: "Handmade", image: "https://images.unsplash.com/photo-1602874801006-c092da73d8e1?w=800&h=800&fit=crop", rating: 4.8, reviews: 156, description: "Set of 3 decorative candle holders.", seller: "Artisan Collective", sellerId: 20, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 567, sellerRating: 4.7 },
  { id: 54, title: "Bookshelf", price: 159, category: "Home", subcategory: "Furniture", material: "Wood", type: "Professional", image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&h=800&fit=crop", rating: 4.7, reviews: 234, description: "5-tier wooden bookshelf.", seller: "WoodCraft Studio", sellerId: 1, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 345, sellerRating: 4.8 },
  { id: 55, title: "Mirror", price: 89, category: "Home", subcategory: "Decor", material: "Glass", type: "Professional", image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&h=800&fit=crop", rating: 4.6, reviews: 178, description: "Round decorative wall mirror.", seller: "Modern Living", sellerId: 17, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 456, sellerRating: 4.9 },
  { id: 56, title: "Plant Pot Set", price: 29, category: "Home", subcategory: "Decor", material: "Ceramic", type: "Handmade", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&h=800&fit=crop", rating: 4.5, reviews: 423, description: "Set of 3 ceramic plant pots.", seller: "Artisan Pottery", sellerId: 3, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 1234, sellerRating: 4.7 },
  { id: 57, title: "Bedding Set", price: 119, category: "Home", subcategory: "Textiles", material: "Cotton", type: "Professional", image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=800&fit=crop", rating: 4.9, reviews: 267, description: "Luxury cotton bedding set.", seller: "Modern Living", sellerId: 17, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 678, sellerRating: 4.9 },
  { id: 58, title: "Side Table", price: 79, category: "Home", subcategory: "Furniture", material: "Wood", type: "Professional", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=800&fit=crop", rating: 4.6, reviews: 189, description: "Compact wooden side table.", seller: "WoodCraft Studio", sellerId: 1, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 445, sellerRating: 4.8 },
  { id: 59, title: "Curtains", price: 69, category: "Home", subcategory: "Textiles", material: "Linen", type: "Professional", image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&h=800&fit=crop", rating: 4.7, reviews: 312, description: "Blackout linen curtains.", seller: "Home Essentials", sellerId: 13, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 892, sellerRating: 4.5 },
  { id: 60, title: "Decorative Tray", price: 32, category: "Home", subcategory: "Decor", material: "Wood", type: "Handmade", image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&h=800&fit=crop", rating: 4.5, reviews: 198, description: "Rustic wooden serving tray.", seller: "Eco Living", sellerId: 10, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 567, sellerRating: 4.8 },

  // Beauty Products (20)
  { id: 61, title: "Face Serum", price: 45, category: "Beauty", subcategory: "Skincare", material: "Liquid", type: "Professional", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop", rating: 4.8, reviews: 456, description: "Hydrating face serum with vitamin C.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 892, sellerRating: 4.8 },
  { id: 62, title: "Makeup Brush Set", price: 39, category: "Beauty", subcategory: "Tools", material: "Synthetic", type: "Professional", image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&h=800&fit=crop", rating: 4.7, reviews: 312, description: "Professional makeup brush set of 12.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 678, sellerRating: 4.8 },
  { id: 63, title: "Moisturizer", price: 35, category: "Beauty", subcategory: "Skincare", material: "Cream", type: "Professional", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=800&fit=crop", rating: 4.6, reviews: 567, description: "Daily moisturizer for all skin types.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 1234, sellerRating: 4.8 },
  { id: 64, title: "Lipstick Set", price: 49, category: "Beauty", subcategory: "Makeup", material: "Cosmetic", type: "Professional", image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&h=800&fit=crop", rating: 4.9, reviews: 423, description: "Set of 5 long-lasting lipsticks.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 892, sellerRating: 4.8 },
  { id: 65, title: "Hair Dryer", price: 89, category: "Beauty", subcategory: "Tools", material: "Plastic", type: "Professional", image: "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800&h=800&fit=crop", rating: 4.7, reviews: 234, description: "Ionic hair dryer with multiple heat settings.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 567, sellerRating: 4.8 },
  { id: 66, title: "Face Mask Set", price: 25, category: "Beauty", subcategory: "Skincare", material: "Sheet", type: "Professional", image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&h=800&fit=crop", rating: 4.5, reviews: 678, description: "Set of 10 hydrating face masks.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 25, qtySold: 1567, sellerRating: 4.8 },
  { id: 67, title: "Perfume", price: 79, category: "Beauty", subcategory: "Fragrance", material: "Liquid", type: "Professional", image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&h=800&fit=crop", rating: 4.8, reviews: 345, description: "Floral perfume with long-lasting scent.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 445, sellerRating: 4.8 },
  { id: 68, title: "Nail Polish Set", price: 29, category: "Beauty", subcategory: "Makeup", material: "Cosmetic", type: "Professional", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&h=800&fit=crop", rating: 4.6, reviews: 456, description: "Set of 8 vibrant nail polishes.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 892, sellerRating: 4.8 },
  { id: 69, title: "Eye Shadow Palette", price: 39, category: "Beauty", subcategory: "Makeup", material: "Cosmetic", type: "Professional", image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&h=800&fit=crop", rating: 4.9, reviews: 567, description: "20-color eye shadow palette.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 678, sellerRating: 4.8 },
  { id: 70, title: "Body Lotion", price: 22, category: "Beauty", subcategory: "Skincare", material: "Cream", type: "Professional", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop", rating: 4.7, reviews: 789, description: "Moisturizing body lotion with shea butter.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 1234, sellerRating: 4.8 },
  { id: 71, title: "Face Cleanser", price: 28, category: "Beauty", subcategory: "Skincare", material: "Gel", type: "Professional", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=800&fit=crop", rating: 4.6, reviews: 423, description: "Gentle foaming face cleanser.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 892, sellerRating: 4.8 },
  { id: 72, title: "Hair Straightener", price: 69, category: "Beauty", subcategory: "Tools", material: "Ceramic", type: "Professional", image: "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800&h=800&fit=crop", rating: 4.8, reviews: 312, description: "Ceramic hair straightener with temperature control.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 567, sellerRating: 4.8 },
  { id: 73, title: "Sunscreen SPF 50", price: 32, category: "Beauty", subcategory: "Skincare", material: "Cream", type: "Professional", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop", rating: 4.9, reviews: 678, description: "Broad-spectrum sunscreen SPF 50.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 1567, sellerRating: 4.8 },
  { id: 74, title: "Makeup Remover", price: 18, category: "Beauty", subcategory: "Skincare", material: "Liquid", type: "Professional", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=800&fit=crop", rating: 4.5, reviews: 456, description: "Gentle makeup remover for sensitive skin.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 1234, sellerRating: 4.8 },
  { id: 75, title: "Blush Palette", price: 35, category: "Beauty", subcategory: "Makeup", material: "Cosmetic", type: "Professional", image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&h=800&fit=crop", rating: 4.7, reviews: 345, description: "6-color blush palette with mirror.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 678, sellerRating: 4.8 },
  { id: 76, title: "Hair Mask", price: 26, category: "Beauty", subcategory: "Haircare", material: "Cream", type: "Professional", image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&h=800&fit=crop", rating: 4.8, reviews: 567, description: "Deep conditioning hair mask.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 20, qtySold: 892, sellerRating: 4.8 },
  { id: 77, title: "Foundation", price: 42, category: "Beauty", subcategory: "Makeup", material: "Cosmetic", type: "Professional", image: "https://images.unsplash.com/photo-1631214524020-7e18db3a8b03?w=800&h=800&fit=crop", rating: 4.9, reviews: 423, description: "Full-coverage liquid foundation.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 0, qtySold: 1234, sellerRating: 4.8 },
  { id: 78, title: "Eyeliner Set", price: 24, category: "Beauty", subcategory: "Makeup", material: "Cosmetic", type: "Professional", image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&h=800&fit=crop", rating: 4.6, reviews: 312, description: "Set of 3 waterproof eyeliners.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 25, qtySold: 892, sellerRating: 4.8 },
  { id: 79, title: "Body Scrub", price: 28, category: "Beauty", subcategory: "Skincare", material: "Cream", type: "Professional", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop", rating: 4.7, reviews: 234, description: "Exfoliating body scrub with essential oils.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 10, qtySold: 567, sellerRating: 4.8 },
  { id: 80, title: "Mascara", price: 19, category: "Beauty", subcategory: "Makeup", material: "Cosmetic", type: "Professional", image: "https://images.unsplash.com/photo-1631214524020-7e18db3a8b03?w=800&h=800&fit=crop", rating: 4.8, reviews: 678, description: "Volumizing mascara for dramatic lashes.", seller: "Beauty Hub", sellerId: 14, inStock: true, quality: "new", saleType: "selling", discount: 15, qtySold: 1567, sellerRating: 4.8 },
];

export const mockFriends = [
  { id: 2, name: "Sofia Martinez", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop", online: true },
  { id: 3, name: "James Chen", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop", online: true },
  { id: 4, name: "Emma Davis", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop", online: false },
  { id: 5, name: "Michael Brown", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop", online: true },
];

export const mockFeedItems = [
  { type: "trending", title: "Trending Products", products: [1, 2, 3, 4] },
  { type: "activity", user: "Sofia Martinez", action: "reviewed", productId: 2, rating: 5, text: "Absolutely love this smartwatch! Best purchase this year." },
  { type: "recommended", title: "AI Recommended for You", products: [5, 6, 7] },
  { type: "activity", user: "James Chen", action: "purchased", productId: 3, text: "Just got these beautiful vases! Can't wait to style them." },
  { type: "sponsored", title: "Special Deal", productId: 8, discount: 20 },
  { type: "recommended", title: "Based on Your Activity", products: [1, 4, 6] },
];

export const mockPosts = [
  { id: 1, image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=600&fit=crop", likes: 234, comments: 12 },
  { id: 2, image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=600&fit=crop", likes: 189, comments: 8 },
  { id: 3, image: "https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?w=600&h=600&fit=crop", likes: 412, comments: 23 },
  { id: 4, image: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=600&h=600&fit=crop", likes: 367, comments: 19 },
  { id: 5, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop", likes: 523, comments: 34 },
  { id: 6, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop", likes: 298, comments: 15 },
];

export const mockPurchases = [
  { id: 1, productId: 2, date: "2024-10-15", status: "Delivered" },
  { id: 2, productId: 4, date: "2024-10-08", status: "Delivered" },
  { id: 3, productId: 5, date: "2024-09-22", status: "Delivered" },
];

export const mockFeedData = [
  { 
    id: 1, 
    type: "activity", 
    userName: "Sofia Martinez", 
    userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    action: "reviewed Smartwatch Pro X",
    time: "2 hours ago"
  },
  { 
    id: 2, 
    type: "activity", 
    userName: "James Chen", 
    userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    action: "purchased Ceramic Vase Set",
    time: "5 hours ago"
  },
  { 
    id: 3, 
    type: "activity", 
    userName: "Emma Davis", 
    userAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    action: "liked Handmade Wooden Chair",
    time: "1 day ago"
  },
  { 
    id: 4, 
    type: "activity", 
    userName: "Michael Brown", 
    userAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop",
    action: "added Leather Tote Bag to wishlist",
    time: "2 days ago"
  },
  { 
    id: 5, 
    type: "activity", 
    userName: "Sofia Martinez", 
    userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    action: "shared Smart LED Lamp",
    time: "3 days ago"
  }
];

export const aiResponses: Record<string, string> = {
  material: "This product is made from eco-friendly bamboo, sourced sustainably from certified forests.",
  care: "To maintain this product, simply wipe with a damp cloth. Avoid harsh chemicals and direct sunlight.",
  shipping: "Free shipping on orders over $50! Standard delivery takes 3-5 business days.",
  return: "We offer a 30-day return policy. Items must be unused and in original packaging.",
  warranty: "This product comes with a 1-year manufacturer warranty covering defects.",
  compare: "Compared to similar products, this offers better durability and eco-friendly materials at a competitive price.",
  default: "I'm here to help! Ask me about materials, care instructions, shipping, returns, or warranty information."
};