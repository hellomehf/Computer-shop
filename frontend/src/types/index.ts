export interface ProductImage {
  id: number
  url: string
  sort_order: number
}

export interface Category {
  id: number
  name: string
  slug: string
  icon: string | null
  parent_id: number | null
  products_count?: number
  children?: Category[]
}

export interface Review {
  id: number
  rating: number
  comment: string | null
  is_verified_purchase: boolean
  user: {
    name: string
    avatar: string | null
  }
  created_at: string
}

export interface ProductSpecs {
  [key: string]: string
}

export interface Product {
  id: number
  name: string
  slug: string
  description?: string | null
  price: number
  sku?: string | null
  stock_quantity: number
  in_stock: boolean
  low_stock: boolean
  thumbnail_icon: string | null
  image: string | null
  badge: string | null
  rating_avg: number
  rating_count: number
  is_featured: boolean
  is_best_seller: boolean
  status: string
  specs?: ProductSpecs | null
  category?: Category | null
  images?: ProductImage[]
  reviews?: Review[]
  reviews_summary?: {
    total: number
    distribution: Record<number, number>
  } | null
  created_at?: string | null
}

export interface CartItem {
  id: number
  quantity: number
  unit_price: number
  line_total: number
  product: Product
}

export interface Cart {
  id: number
  token: string
  items_count: number
  items_total: number
  subtotal: number
  shipping: number
  items: CartItem[]
}

export interface WishlistItem {
  id: number
  product: Product
  created_at: string | null
}

export interface Address {
  id: number
  label: string
  line1: string
  line2: string | null
  city: string
  state: string
  postal_code: string
  country: string
  is_default: boolean
}

export type CouponDiscountType = 'percent' | 'fixed'

export interface Coupon {
  id: number
  code: string
  discount_type: CouponDiscountType
  discount_value: number
  expires_at: string | null
  usage_limit: number | null
  used_count: number
  is_active: boolean
}

export interface OrderAddress {
  line1: string
  line2?: string | null
  city: string
  state?: string | null
  postal_code?: string | null
  country: string
  label?: string | null
}

export interface OrderItem {
  id: number
  product_id: number
  product_name: string
  unit_price: number
  quantity: number
  line_total: number
  thumbnail_icon: string | null
  image: string | null
  category_name: string | null
}

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed'

export interface Order {
  id: number
  order_number: string
  status: OrderStatus
  subtotal: number
  shipping: number
  tax: number
  discount: number
  total: number
  shipping_address: OrderAddress
  billing_address: OrderAddress
  shipping_method: string
  payment_method: string
  payment_status: PaymentStatus
  coupon: Coupon | null
  items: OrderItem[]
  created_at: string | null
  paid_at: string | null
}

export type UserRole = 'customer' | 'staff' | 'admin'

export interface User {
  id: number
  name: string
  email: string
  avatar: string | null
  role: UserRole
  is_admin: boolean
  email_verified_at: string | null
  created_at: string | null
}

export interface Testimonial {
  name: string
  role: string
  text: string
  avatar?: string | null
}

export interface HomePayload {
  categories: Category[]
  featured: Product[]
  best_sellers: Product[]
  new_arrivals: Product[]
  testimonials: Review[]
}

export interface ResourceCollection<T> {
  data: T[]
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
  path: string
  first_page_url: string
  last_page_url: string
  next_page_url: string | null
  prev_page_url: string | null
  links: Array<{ url: string | null; label: string; active: boolean }>
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
  links?: PaginationMeta['links']
}

export interface ProductFilters {
  search?: string
  category?: string
  featured?: boolean
  best_seller?: boolean
  in_stock?: boolean
  min_rating?: number
  min_price?: number
  max_price?: number
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'rating' | 'popular'
  page?: number
  per_page?: number
}

export interface CartResponse {
  cart: Cart
  message?: string
}

export interface AuthResponse {
  user: User
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}
