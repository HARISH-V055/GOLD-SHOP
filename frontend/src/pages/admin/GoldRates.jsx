import { useEffect, useState } from 'react'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const GoldRates = () => {
  const [rates, setRates] = useState({
    '22K': '',
    '18K': '',
    '14K': '',
    '24K': ''
  })
  const [currentRates, setCurrentRates] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCurrentRates()
  }, [])

  const fetchCurrentRates = async () => {
    try {
      const res = await api.get('/gold-rate')
      if (res.data.success && res.data.rates) {
        setCurrentRates(res.data.rates)
        setRates(res.data.rates)
      } else {
        // Fallback to default rates if response structure is different
        const defaultRates = {
          '22K': 6500,
          '18K': 5317,
          '14K': 4134,
          '24K': 7091
        }
        setCurrentRates(defaultRates)
        setRates(defaultRates)
      }
    } catch (error) {
      console.error('Error fetching gold rates:', error)
      // Set default rates on error
      const defaultRates = {
        '22K': 6500,
        '18K': 5317,
        '14K': 4134,
        '24K': 7091
      }
      setCurrentRates(defaultRates)
      setRates(defaultRates)
      toast.error('Failed to load gold rates. Using default values.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (purity, value) => {
    setRates(prev => ({
      ...prev,
      [purity]: value
    }))
  }

  const handleUpdate = async () => {
    try {
      // Validate rates
      const ratesToUpdate = {}
      for (const [purity, value] of Object.entries(rates)) {
        if (value && !isNaN(value) && parseFloat(value) > 0) {
          ratesToUpdate[purity] = parseFloat(value)
        }
      }

      if (Object.keys(ratesToUpdate).length === 0) {
        toast.error('Please enter at least one valid rate')
        return
      }

      const res = await api.post('/gold-rate/update', { rates: ratesToUpdate })
      if (res.data.success) {
        toast.success('Gold rates updated successfully')
        fetchCurrentRates()
      } else {
        throw new Error(res.data.message || 'Update failed')
      }
    } catch (error) {
      console.error('Update error:', error)
      const message = error.response?.data?.message || error.message || 'Failed to update gold rates'
      toast.error(message)
    }
  }

  const handleFetchFromAPI = async () => {
    try {
      const res = await api.post('/gold-rate/fetch-api')
      if (res.data.success && res.data.rates) {
        // Convert array to object format
        const ratesObj = {}
        if (Array.isArray(res.data.rates)) {
          res.data.rates.forEach(rate => {
            ratesObj[rate.purity] = rate.ratePerGram
          })
        } else {
          // If already an object
          Object.assign(ratesObj, res.data.rates)
        }
        setRates(ratesObj)
        toast.success('Gold rates fetched from API')
        fetchCurrentRates()
      } else {
        throw new Error('Invalid response from API')
      }
    } catch (error) {
      console.error('Fetch API error:', error)
      const message = error.response?.data?.message || error.message || 'Failed to fetch gold rates from API'
      toast.error(message)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500"></div>
      </div>
    )
  }

  return (
    <div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Current Rates (per gram)</h2>
        <div className="space-y-4">
          {['22K', '18K', '14K', '24K'].map((purity) => (
            <div key={purity} className="flex items-center justify-between">
              <label className="text-lg font-medium w-24">{purity}</label>
              <div className="flex items-center space-x-4 flex-1">
                <span className="text-gray-600">₹</span>
                <input
                  type="number"
                  value={rates[purity] || ''}
                  onChange={(e) => handleInputChange(purity, e.target.value)}
                  className="input-field flex-1"
                  placeholder="Enter rate"
                  step="0.01"
                  min="0"
                />
                {currentRates && (
                  <span className="text-sm text-gray-500 w-32">
                    Current: ₹{currentRates[purity]?.toLocaleString() || 'N/A'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="flex space-x-4 mt-6">
          <button onClick={handleUpdate} className="btn-primary">
            Update Rates
          </button>
          <button onClick={handleFetchFromAPI} className="btn-secondary">
            Fetch from API
          </button>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          <strong>Note:</strong> Gold rates are used to calculate product prices. 
          Update rates regularly to ensure accurate pricing. The "Fetch from API" 
          button uses a mock API in this demo.
        </p>
      </div>
    </div>
  )
}

export default GoldRates

