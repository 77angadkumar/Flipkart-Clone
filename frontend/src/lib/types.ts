export type Category = {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  featured?: boolean;
};

export type Product = {
  _id: string;
  title: string;
  slug: string;
  brand: string;
  description: string;
  category?: Category;
  images: Array<{ url: string; alt?: string }>;
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  stock: number;
  sku: string;
  tags?: string[];
  ratingAverage: number;
  ratingCount: number;
  soldCount: number;
  isFeatured?: boolean;
  isActive?: boolean;
  attributes?: Record<string, string>;
};

export type Review = {
  _id: string;
  rating: number;
  title?: string;
  comment: string;
  helpful?: number;
  createdAt?: string;
  user?: { _id?: string; name: string; avatar?: string };
};

export type ReviewStats = {
  average: number;
  count: number;
  distribution: Array<{ rating: number; count: number }>;
};

export type User = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: "user" | "admin";
  avatar?: string;
  addresses?: Address[];
  savedPaymentMethods?: PaymentMethod[];
  recentlyViewed?: Product[];
};

export type Address = {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Coupon = {
  _id: string;
  code: string;
  type: "percentage" | "flat";
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  expiresAt?: string;
  isActive: boolean;
};

export type PaymentMethod = {
  label: string;
  provider: "card" | "upi" | "wallet" | "cod";
  last4?: string;
  brand?: string;
  isDefault?: boolean;
};

export type NotificationItem = {
  _id: string;
  type: "order_placed" | "order_shipped" | "order_delivered" | "review_received" | "announcement";
  title: string;
  message: string;
  href?: string;
  readAt?: string;
  createdAt: string;
};

export type OrderStatus = "placed" | "confirmed" | "packed" | "shipped" | "out_for_delivery" | "delivered" | "cancelled";
