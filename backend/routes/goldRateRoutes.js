import express from 'express';
import GoldRate from '../models/GoldRate.js';
import { getCurrentGoldRates, fetchGoldRateFromAPI } from '../utils/goldRateService.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/gold-rate
// @desc    Get current gold rates
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    let rates = await getCurrentGoldRates(GoldRate);
    
    // If no rates in database, return default rates
    if (!rates || Object.keys(rates).length === 0) {
      rates = {
        '22K': 6500,
        '18K': 5317,
        '14K': 4134,
        '24K': 7091
      };
    }
    
    res.json({
      success: true,
      rates,
      date: new Date()
    });
  } catch (error) {
    console.error('Error in gold-rate route:', error);
    // Return default rates even on error
    res.json({
      success: true,
      rates: {
        '22K': 6500,
        '18K': 5317,
        '14K': 4134,
        '24K': 7091
      },
      date: new Date()
    });
  }
});

// @route   POST /api/gold-rate/update
// @desc    Update gold rates (Admin/Staff only)
// @access  Private/Admin
router.post('/update', protect, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'staff') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { rates, source = 'manual' } = req.body;

    // Deactivate old rates
    await GoldRate.updateMany({ isActive: true }, { isActive: false });

    // Create new rates
    const newRates = [];
    for (const [purity, ratePerGram] of Object.entries(rates)) {
      if (['22K', '18K', '14K', '24K'].includes(purity)) {
        const goldRate = await GoldRate.create({
          purity,
          ratePerGram,
          source,
          isActive: true
        });
        newRates.push(goldRate);
      }
    }

    res.json({
      success: true,
      message: 'Gold rates updated successfully',
      rates: newRates
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/gold-rate/fetch-api
// @desc    Fetch gold rates from API and update (Admin only)
// @access  Private/Admin
router.post('/fetch-api', protect, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Fetch from API
    const apiRates = await fetchGoldRateFromAPI();

    // Deactivate old rates
    await GoldRate.updateMany({ isActive: true }, { isActive: false });

    // Create new rates
    const newRates = [];
    for (const [purity, ratePerGram] of Object.entries(apiRates)) {
      const goldRate = await GoldRate.create({
        purity,
        ratePerGram,
        source: 'api',
        isActive: true
      });
      newRates.push(goldRate);
    }

    res.json({
      success: true,
      message: 'Gold rates fetched and updated successfully',
      rates: newRates
    });
  } catch (error) {
    next(error) ;
  }
});

export default router;

