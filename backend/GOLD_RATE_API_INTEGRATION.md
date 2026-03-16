# Gold Rate API Integration

## Overview

The gold rate service has been integrated with real-time gold price APIs. The system automatically fetches live gold prices, converts them to Indian Rupees (INR), and calculates rates for different gold purities (22K, 18K, 14K, 24K).

## How It Works

1. **Fetches Gold Price**: Gets the current gold price in USD per troy ounce from multiple API sources
2. **Converts Currency**: Converts USD to INR using real-time exchange rates
3. **Converts Units**: Converts from troy ounces to grams (1 troy ounce = 31.1035 grams)
4. **Calculates Purity Rates**: Calculates rates for different purities based on gold content:
   - 24K = 100% pure gold
   - 22K = 91.67% pure gold
   - 18K = 75% pure gold
   - 14K = 58.33% pure gold

## API Sources (with Fallbacks)

The system tries multiple APIs in order:

1. **Metals API** (if `METALS_API_KEY` is set)
   - Endpoint: `https://api.metals.live/v1/spot/gold`
   - Get free API key: https://metals-api.com/

2. **GoldAPI.io** (if `GOLD_API_KEY` is set)
   - Endpoint: `https://www.goldapi.io/api/XAU/USD`
   - Get free API key: https://www.goldapi.io/

3. **Public Metals API** (no key required)
   - Endpoint: `https://api.metals.live/v1/spot/gold`
   - Free public access

4. **Alternative API** (demo key)
   - Endpoint: `https://api.metals-api.com/v1/latest`
   - Uses demo key

## Exchange Rate API

- **Source**: exchangerate-api.com (free, no API key required)
- **Endpoint**: `https://api.exchangerate-api.com/v4/latest/USD`
- **Fallback**: Defaults to 83 INR per USD if API fails

## Fallback Behavior

If all APIs fail, the system automatically falls back to mock rates:
- 22K: ₹6,500 ± ₹50 per gram
- 18K: Calculated from 22K rate
- 14K: Calculated from 22K rate
- 24K: Calculated from 22K rate

## Configuration

### Optional Environment Variables

Add these to your `.env` file for better API access:

```env
# Gold Rate API Keys (Optional)
METALS_API_KEY=your_metals_api_key_here
GOLD_API_KEY=your_gold_api_key_here
```

**Note**: The system works without API keys using free public APIs, but API keys provide:
- Higher rate limits
- More reliable access
- Better data quality

### Getting API Keys

1. **Metals API** (Recommended)
   - Visit: https://metals-api.com/
   - Sign up for free account
   - Get your API key from dashboard
   - Free tier: 50 requests/month

2. **GoldAPI.io**
   - Visit: https://www.goldapi.io/
   - Sign up for free account
   - Get your API key from dashboard
   - Free tier: 100 requests/month

## Usage

### Automatic Fetching

Gold rates are automatically fetched when:
- Admin clicks "Fetch from API" in the admin dashboard (`/admin/gold-rates`)
- Endpoint: `POST /api/gold-rate/fetch-api` (Admin only)

### Manual Update

Admins can manually update rates:
- Via admin dashboard (`/admin/gold-rates`)
- Endpoint: `POST /api/gold-rate/update` (Admin/Staff)

### Reading Rates

All users can view current rates:
- Endpoint: `GET /api/gold-rate`
- Returns: Current active rates from database

## Error Handling

The system includes comprehensive error handling:
- Network timeouts (5 seconds per API)
- API failures (tries next API)
- Invalid responses (falls back to mock)
- All errors are logged to console

## Testing

To test the integration:

1. **Without API Keys** (uses free public APIs):
   ```bash
   # Start your backend server
   npm run dev
   
   # Login as admin and go to /admin/gold-rates
   # Click "Fetch from API" button
   ```

2. **With API Keys**:
   ```bash
   # Add API keys to .env file
   METALS_API_KEY=your_key_here
   
   # Restart server and test
   npm run dev
   ```

## Rate Limits

- **Free APIs**: Limited requests (varies by provider)
- **With API Keys**: Higher limits (check provider documentation)
- **Recommendation**: Cache rates in database and update periodically (not on every request)

## Notes

- Gold prices update in real-time from international markets
- Rates are stored in MongoDB for caching
- Exchange rates update automatically
- All calculations are done server-side for accuracy
- System gracefully handles API failures

