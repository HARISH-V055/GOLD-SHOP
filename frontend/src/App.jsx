import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import PublicLayout from './components/PublicLayout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import GiftCards from './pages/GiftCards'
import Categories from './pages/Categories'
import Collections from './pages/Collections'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Orders from './pages/Orders'
import AdminDashboard from './pages/admin/Dashboard'
import AdminProducts from './pages/admin/Products'
import AdminOrders from './pages/admin/Orders'
import AdminGoldRates from './pages/admin/GoldRates'
import AdminUsers from './pages/admin/Users'
import AdminLayout from './components/layout/AdminLayout'
import GoldRate from './pages/GoldRate'
import PrivateRoute from './components/PrivateRoute'
import AdminRoute from './components/AdminRoute'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Routes>
            {/* Public Routes with Navbar & Footer */}
            <Route path="/" element={
              <PublicLayout>
                <Home />
              </PublicLayout>
            } />
            <Route path="/products" element={
              <PublicLayout>
                <Products />
              </PublicLayout>
            } />
            <Route path="/products/:id" element={
              <PublicLayout>
                <ProductDetail />
              </PublicLayout>
            } />
            <Route path="/gift-cards" element={
              <PublicLayout>
                <GiftCards />
              </PublicLayout>
            } />
            <Route path="/categories" element={
              <PublicLayout>
                <Categories />
              </PublicLayout>
            } />
            <Route path="/collections" element={
              <PublicLayout>
                <Collections />
              </PublicLayout>
            } />
            <Route path="/gold-rate" element={
              <PublicLayout>
                <GoldRate />
              </PublicLayout>
            } />
            <Route path="/cart" element={
              <PublicLayout>
                <Cart />
              </PublicLayout>
            } />
            <Route path="/login" element={
              <PublicLayout>
                <Login />
              </PublicLayout>
            } />
            <Route path="/register" element={
              <PublicLayout>
                <Register />
              </PublicLayout>
            } />
            
            <Route path="/checkout" element={
              <PublicLayout>
                <PrivateRoute>
                  <Checkout />
                </PrivateRoute>
              </PublicLayout>
            } />
            <Route path="/profile" element={
              <PublicLayout>
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              </PublicLayout>
            } />
            <Route path="/orders" element={
              <PublicLayout>
                <PrivateRoute>
                  <Orders />
                </PrivateRoute>
              </PublicLayout>
            } />
            
            {/* Admin Routes with AdminLayout (no Navbar/Footer) */}
            <Route path="/admin/dashboard" element={
              <AdminRoute>
                <AdminLayout>
                  <AdminDashboard />
                </AdminLayout>
              </AdminRoute>
            } />
            <Route path="/admin/products" element={
              <AdminRoute>
                <AdminLayout>
                  <AdminProducts />
                </AdminLayout>
              </AdminRoute>
            } />
            <Route path="/admin/orders" element={
              <AdminRoute>
                <AdminLayout>
                  <AdminOrders />
                </AdminLayout>
              </AdminRoute>
            } />
            <Route path="/admin/users" element={
              <AdminRoute>
                <AdminLayout>
                  <AdminUsers />
                </AdminLayout>
              </AdminRoute>
            } />
            <Route path="/admin/gold-rates" element={
              <AdminRoute>
                <AdminLayout>
                  <AdminGoldRates />
                </AdminLayout>
              </AdminRoute>
            } />
          </Routes>
          <Toaster position="top-right" />
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
