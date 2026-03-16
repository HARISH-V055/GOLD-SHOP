/**
 * Gold Rate Service - Fetches and manages gold rates
 * Integrates with real gold rate APIs with fallback to mock data
 */

import axios from 'axios';

/**
 * Fetch USD to INR exchange rate
 */
const fetchUSDToINR = async () => {
  try {
    // Using exchangerate-api.com (free, no API key required)
    const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD', {
      timeout: 5000
    });
    return response.data.rates.INR || 83; // Default fallback rate
  } catch (error) {
    console.warn('Failed to fetch USD/INR rate, using default:', error.message);
    return 83; // Default USD to INR rate
  }
};

/**
 * Fetch gold price in USD per ounce from free API
 */
const fetchGoldPriceUSD = async () => {
  try {
    // Try multiple free APIs as fallbacks
    
    // Option 1: metals-api.com (free tier, requires API key but has public endpoint)
    if (process.env.METALS_API_KEY) {
      try {
        const response = await axios.get(
          `https://api.metals.live/v1/spot/gold`,
          {
            headers: {
              'x-api-key': process.env.METALS_API_KEY
            },
            timeout: 5000
          }
        );
        if (response.data && response.data.price) {
          return response.data.price;
        }
      } catch (error) {
        console.warn('Metals API failed, trying alternatives:', error.message);
      }
    }
    
    // Option 2: goldapi.io (free tier available)
    if (process.env.GOLD_API_KEY) {
      try {
        const response = await axios.get(
          `https://www.goldapi.io/api/XAU/USD`,
          {
            headers: {
              'x-api-key': process.env.GOLD_API_KEY
            },
            timeout: 5000
          }
        );
        if (response.data && response.data.price) {
          return response.data.price;
        }
      } catch (error) {
        console.warn('GoldAPI.io failed, trying alternatives:', error.message);
      }
    }
    
    // Option 3: Free public API (no key required) - using metals-api public endpoint
    try {
      const response = await axios.get(
        'https://api.metals.live/v1/spot/gold',
        { timeout: 5000 }
      );
      if (response.data && response.data.price) {
        return response.data.price;
      }
    } catch (error) {
      console.warn('Public metals API failed:', error.message);
    }
    
    // Option 4: Alternative free API
    try {
      const response = await axios.get(
        'https://api.metals-api.com/v1/latest?api_key=demo&base=USD&symbols=XAU',
        { timeout: 5000 }
      );
      if (response.data && response.data.rates && response.data.rates.XAU) {
        // XAU is typically returned as price per troy ounce
        return response.data.rates.XAU;
      }
    } catch (error) {
      console.warn('Alternative API failed:', error.message);
    }
    
    throw new Error('All gold price APIs failed');
  } catch (error) {
    console.error('Error fetching gold price:', error.message);
    throw error;
  }
};

/**
 * Fetch gold rates from real API
 * Returns rates in INR per gram for different purities
 */
export const fetchGoldRateFromAPI = async () => {
  try {
    // Fetch gold price in USD per troy ounce
    const goldPriceUSDPerOunce = await fetchGoldPriceUSD();
    
    // Fetch USD to INR exchange rate
    const usdToInr = await fetchUSDToINR();
    
    // Convert to INR per gram
    // 1 troy ounce = 31.1035 grams
    const troyOunceToGram = 31.1035;
    const goldPriceINRPerGram24K = (goldPriceUSDPerOunce * usdToInr) / troyOunceToGram;
    
    // Calculate rates for different purities
    // Purity percentages: 24K = 100%, 22K = 91.67%, 18K = 75%, 14K = 58.33%
    const rates = {
      '24K': Math.round(goldPriceINRPerGram24K * 100) / 100,
      '22K': Math.round(goldPriceINRPerGram24K * 0.9167 * 100) / 100,
      '18K': Math.round(goldPriceINRPerGram24K * 0.75 * 100) / 100,
      '14K': Math.round(goldPriceINRPerGram24K * 0.5833 * 100) / 100
    };
    
    console.log('✅ Successfully fetched gold rates from API:', rates);
    return rates;
  } catch (error) {
    console.warn('⚠️ Failed to fetch gold rates from API, using fallback:', error.message);
    
    // Fallback to mock rates with slight variation
    const baseRate = 6500; // Base 22K rate per gram
    const variation = Math.random() * 100 - 50; // ±50 variation
    
    return {
      '22K': Math.round((baseRate + variation) * 100) / 100,
      '18K': Math.round((baseRate * 0.818 + variation) * 100) / 100,
      '14K': Math.round((baseRate * 0.636 + variation) * 100) / 100,
      '24K': Math.round((baseRate * 1.091 + variation) * 100) / 100
    };
  }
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

