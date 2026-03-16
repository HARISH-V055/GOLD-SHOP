import { useState, useEffect } from 'react'
import {
  isNotificationSupported,
  requestNotificationPermission,
  getNotificationPermission,
  subscribeToPushNotifications,
  unsubscribeFromPushNotifications,
  sendSubscriptionToBackend,
  showNotification
} from '../utils/notifications'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'

const NotificationSettings = () => {
  const { user } = useAuth()
  const [permission, setPermission] = useState('default')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [preferences, setPreferences] = useState({
    orderUpdates: true,
    offers: true,
    cartReminders: true,
    goldRateAlerts: false
  })

  useEffect(() => {
    checkNotificationStatus()
    loadPreferences()
  }, [])

  const checkNotificationStatus = async () => {
    if (!isNotificationSupported()) {
      setPermission('unsupported')
      return
    }

    const currentPermission = getNotificationPermission()
    setPermission(currentPermission)

    // Check if already subscribed
    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      setIsSubscribed(!!subscription)
    } catch (error) {
      console.error('Error checking subscription:', error)
    }
  }

  const loadPreferences = async () => {
    if (!user) return

    try {
      const res = await api.get('/notifications/preferences')
      if (res.data.preferences) {
        setPreferences(res.data.preferences)
      }
    } catch (error) {
      console.error('Error loading preferences:', error)
    }
  }

  const handleEnableNotifications = async () => {
    setLoading(true)
    try {
      // Request permission
      const permissionResult = await requestNotificationPermission()

      if (permissionResult === 'granted') {
        setPermission('granted')

        // Subscribe to push notifications
        const subscription = await subscribeToPushNotifications()

        // Send subscription to backend
        if (user) {
          await sendSubscriptionToBackend(subscription, user._id)
        }

        setIsSubscribed(true)
        toast.success('Notifications enabled successfully!')

        // Show test notification
        showNotification('Notifications Enabled', {
          body: 'You will now receive updates about your orders and special offers.',
          url: '/profile'
        })
      } else if (permissionResult === 'denied') {
        toast.error('Notification permission denied. Please enable it in your browser settings.')
      }
    } catch (error) {
      console.error('Error enabling notifications:', error)
      toast.error('Failed to enable notifications')
    } finally {
      setLoading(false)
    }
  }

  const handleDisableNotifications = async () => {
    setLoading(true)
    try {
      await unsubscribeFromPushNotifications()
      setIsSubscribed(false)
      toast.success('Notifications disabled')
    } catch (error) {
      console.error('Error disabling notifications:', error)
      toast.error('Failed to disable notifications')
    } finally {
      setLoading(false)
    }
  }

  const handlePreferenceChange = async (key, value) => {
    const newPreferences = { ...preferences, [key]: value }
    setPreferences(newPreferences)

    if (user) {
      try {
        await api.put('/notifications/preferences', { preferences: newPreferences })
        toast.success('Preferences updated')
      } catch (error) {
        console.error('Error updating preferences:', error)
        // Revert on error
        setPreferences(preferences)
      }
    }
  }

  if (!isNotificationSupported()) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          Push notifications are not supported in this browser.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Push Notifications</h3>
        <p className="text-sm text-gray-600 mb-4">
          Get notified about order updates, special offers, and more.
        </p>

        {permission === 'default' && (
          <button
            onClick={handleEnableNotifications}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Enabling...' : 'Enable Notifications'}
          </button>
        )}

        {permission === 'granted' && isSubscribed && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-green-600">Notifications Enabled</p>
                <p className="text-sm text-gray-600">You will receive push notifications</p>
              </div>
              <button
                onClick={handleDisableNotifications}
                disabled={loading}
                className="btn-secondary text-sm"
              >
                {loading ? 'Disabling...' : 'Disable'}
              </button>
            </div>

            <div className="border-t pt-4 space-y-3">
              <h4 className="font-medium">Notification Preferences</h4>
              
              {[
                { key: 'orderUpdates', label: 'Order Updates', desc: 'Get notified when your order status changes' },
                { key: 'offers', label: 'Special Offers', desc: 'Receive notifications about discounts and promotions' },
                { key: 'cartReminders', label: 'Cart Reminders', desc: 'Reminders about items left in your cart' },
                { key: 'goldRateAlerts', label: 'Gold Rate Alerts', desc: 'Get notified about significant gold rate changes' }
              ].map((pref) => (
                <label key={pref.key} className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences[pref.key]}
                    onChange={(e) => handlePreferenceChange(pref.key, e.target.checked)}
                    className="mt-1 w-4 h-4 text-gold-600 border-gray-300 rounded focus:ring-gold-500"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{pref.label}</p>
                    <p className="text-xs text-gray-500">{pref.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {permission === 'denied' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-800 mb-2">
              Notification permission is denied. To enable notifications:
            </p>
            <ol className="text-sm text-red-700 list-decimal list-inside space-y-1">
              <li>Click the lock icon in your browser's address bar</li>
              <li>Select "Site settings"</li>
              <li>Change "Notifications" to "Allow"</li>
              <li>Refresh this page</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}

export default NotificationSettings

