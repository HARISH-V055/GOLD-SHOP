import express from 'express';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import webpush from 'web-push';

const router = express.Router();

// Configure web-push (VAPID keys should be in environment variables)
// Note: Generate VAPID keys using: npx web-push generate-vapid-keys
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:support@sudhajewelry.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
} else {
  console.warn('⚠️  VAPID keys not configured. Push notifications will not work.');
  console.warn('   Generate keys using: npx web-push generate-vapid-keys');
  console.warn('   Add to .env: VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY');
}

// @route   POST /api/notifications/subscribe
// @desc    Subscribe user to push notifications
// @access  Private
router.post('/subscribe', protect, async (req, res, next) => {
  try {
    const { subscription } = req.body;
    const userId = req.user.id;

    if (!subscription) {
      return res.status(400).json({ message: 'Subscription object is required' });
    }

    // Update user with push subscription
    await User.findByIdAndUpdate(userId, {
      pushSubscription: {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth
        }
      }
    });

    res.json({
      success: true,
      message: 'Successfully subscribed to push notifications'
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/notifications/unsubscribe
// @desc    Unsubscribe user from push notifications
// @access  Private
router.post('/unsubscribe', protect, async (req, res, next) => {
  try {
    const userId = req.user.id;

    await User.findByIdAndUpdate(userId, {
      $unset: { pushSubscription: 1 }
    });

    res.json({
      success: true,
      message: 'Successfully unsubscribed from push notifications'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/notifications/preferences
// @desc    Get user notification preferences
// @access  Private
router.get('/preferences', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('notificationPreferences pushSubscription');
    
    res.json({
      success: true,
      preferences: user.notificationPreferences || {
        orderUpdates: true,
        offers: true,
        cartReminders: true,
        goldRateAlerts: false
      },
      subscribed: !!user.pushSubscription
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/notifications/preferences
// @desc    Update user notification preferences
// @access  Private
router.put('/preferences', protect, async (req, res, next) => {
  try {
    const { preferences } = req.body;
    const userId = req.user.id;

    await User.findByIdAndUpdate(userId, {
      notificationPreferences: preferences
    });

    res.json({
      success: true,
      message: 'Preferences updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    const userId = req.user.id;

    const query = { user: userId };
    if (unreadOnly === 'true') {
      query.read = false;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ user: userId, read: false });

    res.json({
      success: true,
      notifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      unreadCount
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', protect, async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.read = true;
    await notification.save();

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user.id, read: false },
      { read: true }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
});

// Helper function to send push notification
export const sendPushNotification = async (userId, notificationData) => {
  try {
    // Check if VAPID keys are configured
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) {
      console.warn('VAPID keys not configured. Skipping push notification.');
      return { success: false, message: 'VAPID keys not configured' };
    }

    const user = await User.findById(userId).select('pushSubscription notificationPreferences');
    
    if (!user || !user.pushSubscription) {
      return { success: false, message: 'User not subscribed' };
    }

    // Check if user has enabled this type of notification
    const { type } = notificationData;
    const preferences = user.notificationPreferences || {};
    
    if (type === 'order' && !preferences.orderUpdates) return { success: false, message: 'Preference disabled' };
    if (type === 'offer' && !preferences.offers) return { success: false, message: 'Preference disabled' };
    if (type === 'cart' && !preferences.cartReminders) return { success: false, message: 'Preference disabled' };
    if (type === 'goldRate' && !preferences.goldRateAlerts) return { success: false, message: 'Preference disabled' };

    const payload = JSON.stringify({
      title: notificationData.title,
      body: notificationData.body,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      data: {
        url: notificationData.url || '/',
        ...notificationData.data
      }
    });

    await webpush.sendNotification(user.pushSubscription, payload);

    // Save notification to database
    await Notification.create({
      user: userId,
      type: notificationData.type || 'system',
      title: notificationData.title,
      body: notificationData.body,
      data: notificationData.data || {},
      url: notificationData.url,
      sent: true,
      sentAt: new Date()
    });

    return { success: true };
  } catch (error) {
    console.error('Error sending push notification:', error);
    return { success: false, error: error.message };
  }
};

export default router;

