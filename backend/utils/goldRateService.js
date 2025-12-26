/**
 * Gold Rate Service - Fetches and manages gold rates
 * In production, integrate with real gold rate APIs
 */

// Mock gold rate API - replace with real API in production
export const fetchGoldRateFromAPI = async () => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock rates (in production, fetch from real API)
  const baseRate = 6500; // Base 22K rate per gram
  const variation = Math.random() * 100 - 50; // ±50 variation
  
  return {
    '22K': Math.round((baseRate + variation) * 100) / 100,
    '18K': Math.round((baseRate * 0.818 + variation) * 100) / 100,
    '14K': Math.round((baseRate * 0.636 + variation) * 100) / 100,
    '24K': Math.round((baseRate * 1.091 + variation) * 100) / 100
  };
};

/**
 * Get current active gold rates from database
 */
export const getCurrentGoldRates = async (GoldRate) => {
  try {
    // Check if GoldRate model exists and is connected
    if (!GoldRate) {
      throw new Error('GoldRate model not available');
    }

    const rates = await GoldRate.find({ isActive: true })
      .sort({ date: -1 })
      .limit(4); // One for each purity
    
    const rateMap = {};
    if (rates && rates.length > 0) {
      rates.forEach(rate => {
        rateMap[rate.purity] = rate.ratePerGram;
      });
    }
    
    // If no rates found, return empty object (caller will use defaults)
    return rateMap;
  } catch (error) {
    console.error('Error fetching gold rates from database:', error);
    // Return empty object so caller can use defaults
    return {};
  }
};

