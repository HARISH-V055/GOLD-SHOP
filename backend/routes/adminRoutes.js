import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/stats', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'customer' });
    
    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        totalUsers,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        pendingOrders
      },
      recentOrders
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/orders
// @desc    Get all orders (Admin view)
// @access  Private/Admin
router.get('/orders', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user (role, status, etc.)
// @access  Private/Admin
router.put('/users/:id', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { role, isActive, name, phone, address } = req.body;
    const updateData = {};

    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Private/Admin
router.delete('/users/:id', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Prevent deleting yourself
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/reports/sales
// @desc    Get sales report
// @access  Private/Admin
router.get('/reports/sales', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { startDate, endDate } = req.query;
    const query = {};

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const orders = await Order.find(query).populate('user', 'name email phone');
    
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const completedOrders = orders.filter(o => o.status === 'delivered').length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
    
    const avgOrderValue = totalOrders > 0 ? Math.round((totalRevenue / totalOrders) * 100) / 100 : 0;

    // Orders by status
    const ordersByStatus = {
      pending: pendingOrders,
      delivered: completedOrders,
      cancelled: cancelledOrders,
      processing: orders.filter(o => o.status === 'processing').length
    };

    // Orders by date (grouped by day for last 30 days)
    const ordersbyDate = {};
    orders.forEach(order => {
      const date = new Date(order.createdAt).toLocaleDateString();
      ordersbyDate[date] = (ordersbyDate[date] || 0) + 1;
    });

    res.json({
      success: true,
      report: {
        period: { startDate: startDate || 'All time', endDate: endDate || 'Today' },
        totalOrders,
        totalRevenue,
        completedOrders,
        pendingOrders,
        cancelledOrders,
        avgOrderValue,
        ordersByStatus,
        ordersbyDate,
        generatedAt: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/reports/products
// @desc    Get product sales report
// @access  Private/Admin
router.get('/reports/products', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const products = await Product.find({ isActive: true });
    const orders = await Order.find();

    const productSalesData = [];

    products.forEach(product => {
      let totalSold = 0;
      let totalRevenue = 0;

      orders.forEach(order => {
        const item = order.items.find(i => i.productId === product._id.toString());
        if (item) {
          totalSold += item.quantity;
          totalRevenue += item.totalPrice || 0;
        }
      });

      productSalesData.push({
        productId: product._id,
        name: product.name,
        category: product.category,
        weight: product.weight,
        price: product.price,
        totalSold,
        totalRevenue,
        stock: product.stock
      });
    });

    // Sort by revenue
    productSalesData.sort((a, b) => b.totalRevenue - a.totalRevenue);

    res.json({
      success: true,
      report: {
        totalProducts: products.length,
        productSalesData,
        topProducts: productSalesData.slice(0, 10),
        generatedAt: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/reports/customers
// @desc    Get customer report
// @access  Private/Admin
router.get('/reports/customers', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const customers = await User.find({ role: 'customer' }).select('-password');
    const orders = await Order.find().populate('user');

    const customerData = customers.map(customer => {
      const customerOrders = orders.filter(o => {
        const orderId = o.user && o.user._id ? o.user._id.toString() : o.user;
        return orderId === customer._id.toString();
      });
      const totalSpent = customerOrders.reduce((sum, order) => sum + (order.total || 0), 0);
      const orderCount = customerOrders.length;

      return {
        customerId: customer._id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        joinDate: customer.createdAt,
        totalOrders: orderCount,
        totalSpent,
        avgOrderValue: orderCount > 0 ? Math.round((totalSpent / orderCount) * 100) / 100 : 0,
        lastOrderDate: customerOrders.length > 0 ? customerOrders[customerOrders.length - 1].createdAt : null
      };
    });

    // Sort by total spent
    customerData.sort((a, b) => b.totalSpent - a.totalSpent);

    res.json({
      success: true,
      report: {
        totalCustomers: customers.length,
        activeCustomers: customerData.filter(c => c.totalOrders > 0).length,
        customerData,
        topCustomers: customerData.slice(0, 10),
        generatedAt: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/reports/inventory
// @desc    Get inventory report
// @access  Private/Admin
router.get('/reports/inventory', async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const products = await Product.find();

    const inventoryData = products.map(product => ({
      productId: product._id,
      name: product.name,
      category: product.category,
      weight: product.weight,
      stock: product.stock,
      price: product.price,
      totalValue: product.stock * product.price,
      isActive: product.isActive
    }));

    const totalProducts = inventoryData.length;
    const activeProducts = inventoryData.filter(p => p.isActive).length;
    const totalInventoryValue = inventoryData.reduce((sum, p) => sum + p.totalValue, 0);
    const lowStockProducts = inventoryData.filter(p => p.stock < 5);

    res.json({
      success: true,
      report: {
        totalProducts,
        activeProducts,
        totalInventoryValue,
        lowStockCount: lowStockProducts.length,
        inventoryData,
        lowStockProducts,
        generatedAt: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;

