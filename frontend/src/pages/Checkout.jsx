import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'
import { formatPhoneNumber, formatPinCode, validateIndianPhone, validateIndianPin } from '../utils/formHelpers'

const Checkout = () => {
  const navigate = useNavigate()
  const { cartItems, getCartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [shippingAddress, setShippingAddress] = useState({
    name: user?.name || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    phone: user?.phone || ''
  })

  const subtotal = getCartTotal()
  const gst = subtotal * 0.03
  const total = subtotal + gst

  const handleInputChange = (e) => {
    setShippingAddress(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const orderData = {
        items: cartItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        shippingAddress,
        notes: ''
      }

      const res = await api.post('/orders', orderData)
      toast.success('Order placed successfully!')
      clearCart()
      navigate(`/orders/${res.data.order._id}`)
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to place order'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-sm uppercase tracking-[0.25em] text-[#7f1d4a]/60 mb-2">Complete Your Purchase</p>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#7f1d4a] mb-4">Checkout</h1>
        <div className="w-24 h-1 bg-gold-500"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Shipping Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card p-8 space-y-6">
            <h2 className="text-2xl font-serif font-bold text-[#7f1d4a] mb-6">Shipping Address</h2>
            
            <div>
              <label className="block text-sm font-medium mb-2">Full Name *</label>
              <input
                type="text"
                name="name"
                value={shippingAddress.name}
                onChange={handleInputChange}
                required
                autoComplete="name"
                autoCapitalize="words"
                className="input-field"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={shippingAddress.phone}
                onChange={(e) => {
                  const formatted = formatPhoneNumber(e.target.value)
                  setShippingAddress(prev => ({
                    ...prev,
                    phone: formatted
                  }))
                }}
                required
                autoComplete="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength="10"
                className="input-field"
                placeholder="10-digit mobile number"
              />
              <p className="text-xs text-gray-500 mt-1">Enter 10-digit mobile number</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Street Address *</label>
              <input
                type="text"
                name="street"
                value={shippingAddress.street}
                onChange={handleInputChange}
                required
                autoComplete="street-address"
                className="input-field"
                placeholder="House/Flat No., Building, Street"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">City *</label>
                <input
                  type="text"
                  name="city"
                  value={shippingAddress.city}
                  onChange={handleInputChange}
                  required
                  autoComplete="address-level2"
                  autoCapitalize="words"
                  className="input-field"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">State *</label>
                <input
                  type="text"
                  name="state"
                  value={shippingAddress.state}
                  onChange={handleInputChange}
                  required
                  autoComplete="address-level1"
                  autoCapitalize="words"
                  className="input-field"
                  placeholder="State"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">ZIP Code *</label>
              <input
                type="text"
                name="zipCode"
                value={shippingAddress.zipCode}
                onChange={(e) => {
                  const formatted = formatPinCode(e.target.value)
                  setShippingAddress(prev => ({
                    ...prev,
                    zipCode: formatted
                  }))
                }}
                required
                autoComplete="postal-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength="6"
                className="input-field"
                placeholder="6-digit PIN code"
              />
              <p className="text-xs text-gray-500 mt-1">Enter 6-digit PIN code</p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This is a demo checkout. No real payment will be processed.
              </p>
            </div>
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-20">
            <h2 className="text-2xl font-serif font-bold text-[#7f1d4a] mb-6">Order Summary</h2>
            
            <div className="space-y-2 mb-4">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span>{item.name} x{item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (3%):</span>
                <span>₹{gst.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-bold text-xl">
                <span>Total:</span>
                <span className="text-gold-600">₹{total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary w-full mt-6 disabled:opacity-50"
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout

