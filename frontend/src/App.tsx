import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { PageLoader } from '@/components/ui/Spinner'
import { AuthPromptModal } from '@/components/ui/AuthPromptModal'
import { NotFoundPage } from '@/pages/NotFoundPage'

function lazyPage(
  loader: () => Promise<{ default: ComponentType }>,
): ReactNode {
  const Component = lazy(loader)
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  )
}

const HomePage = lazyPage(() =>
  import('@/pages/HomePage').then((m) => ({ default: m.HomePage })),
)
const ProductsPage = lazyPage(() =>
  import('@/pages/ProductsPage').then((m) => ({ default: m.ProductsPage })),
)
const ProductDetailPage = lazyPage(() =>
  import('@/pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
)
const CartPage = lazyPage(() =>
  import('@/pages/CartPage').then((m) => ({ default: m.CartPage })),
)
const CheckoutPage = lazyPage(() =>
  import('@/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
)
const LoginPage = lazyPage(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const RegisterPage = lazyPage(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
)
const ForgotPasswordPage = lazyPage(() =>
  import('@/pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
)
const ResetPasswordPage = lazyPage(() =>
  import('@/pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
)
const AccountLayout = lazyPage(() =>
  import('@/pages/account/AccountLayout').then((m) => ({ default: m.AccountLayout })),
)
const AccountDashboardPage = lazyPage(() =>
  import('@/pages/account/AccountDashboardPage').then((m) => ({
    default: m.AccountDashboardPage,
  })),
)
const OrdersPage = lazyPage(() =>
  import('@/pages/account/OrdersPage').then((m) => ({ default: m.OrdersPage })),
)
const OrderDetailPage = lazyPage(() =>
  import('@/pages/account/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage })),
)
const AddressesPage = lazyPage(() =>
  import('@/pages/account/AddressesPage').then((m) => ({ default: m.AddressesPage })),
)
const WishlistPage = lazyPage(() =>
  import('@/pages/account/WishlistPage').then((m) => ({ default: m.WishlistPage })),
)
const AdminLayout = lazyPage(() =>
  import('@/pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
)
const AdminDashboardPage = lazyPage(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
)
const AdminProductsPage = lazyPage(() =>
  import('@/pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
)
const AdminOrdersPage = lazyPage(() =>
  import('@/pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })),
)
const AdminCategoriesPage = lazyPage(() =>
  import('@/pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })),
)
const AdminCustomersPage = lazyPage(() =>
  import('@/pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage })),
)

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={HomePage} />
          <Route path="/products" element={ProductsPage} />
          <Route path="/products/:slug" element={ProductDetailPage} />
          <Route path="/cart" element={CartPage} />
          <Route path="/checkout" element={CheckoutPage} />
          <Route path="/login" element={LoginPage} />
          <Route path="/register" element={RegisterPage} />
          <Route path="/forgot-password" element={ForgotPasswordPage} />
          <Route path="/reset-password" element={ResetPasswordPage} />
          <Route path="/account" element={AccountLayout}>
            <Route index element={AccountDashboardPage} />
            <Route path="orders" element={OrdersPage} />
            <Route path="orders/:orderNumber" element={OrderDetailPage} />
            <Route path="addresses" element={AddressesPage} />
            <Route path="wishlist" element={WishlistPage} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/admin" element={AdminLayout}>
          <Route index element={AdminDashboardPage} />
          <Route path="products" element={AdminProductsPage} />
          <Route path="orders" element={AdminOrdersPage} />
          <Route path="categories" element={AdminCategoriesPage} />
          <Route path="customers" element={AdminCustomersPage} />
        </Route>
      </Routes>
      <AuthPromptModal />
    </>
  )
}
