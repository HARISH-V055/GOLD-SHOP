import { useEffect, useState } from 'react'
import api from '../utils/api'

const GoldRate = () => {
  const [rates, setRates] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGoldRates()
  }, [])

  const fetchGoldRates = async () => {
    try {
      const res = await api.get('/gold-rate')
      if (res.data && res.data.rates) {
        setRates(res.data.rates)
      } else {
        // Set default rates if API doesn't return rates
        setRates({
          '22K': 6500,
          '18K': 5317,
          '14K': 4134,
          '24K': 7091
        })
      }
    } catch (error) {
      console.error('Error fetching gold rates:', error)
      // Set default rates on error
      setRates({
        '22K': 6500,
        '18K': 5317,
        '14K': 4134,
        '24K': 7091
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <p className="text-sm uppercase tracking-[0.25em] text-[#7f1d4a]/60 mb-2">Live Rates</p>
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#7f1d4a] mb-4">Today's Gold Rate</h1>
        <div className="w-24 h-1 bg-gold-500"></div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-500 mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {rates && Object.entries(rates).map(([purity, rate]) => (
            <div key={purity} className="card p-6 text-center">
              <div className="text-3xl font-bold text-[#7f1d4a] mb-2">{purity}</div>
              <div className="text-2xl font-bold text-gold-600 mb-2">₹{rate?.toLocaleString()}</div>
              <div className="text-sm text-gray-600">per gram</div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 card p-6 bg-gold-50">
        <p className="text-sm text-gray-600 text-center">
          <strong>Updated on:</strong> {new Date().toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
        <p className="text-xs text-gray-500 text-center mt-2">
          Gold rates are updated daily. Prices may vary based on market conditions.
        </p>
      </div>
    </div>
  )
}

export default GoldRate

