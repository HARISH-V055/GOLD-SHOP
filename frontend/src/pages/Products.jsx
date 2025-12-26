import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../utils/api'
import { ProductCardSkeleton } from '../components/Skeletons'

const Products = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: '',
    metal: '',
    purity: '',
    occasion: '',
    style: '',
    minWeight: '',
    maxWeight: '',
    search: '',
    sort: 'newest'
  })
  const [pagination, setPagination] = useState({ page: 1, pages: 1 })
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    // Initialize filters from URL params
    const category = searchParams.get('category') || ''
    setFilters(prev => ({ ...prev, category }))
  }, [searchParams])

  useEffect(() => {
    fetchProducts()
  }, [filters, pagination.page])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = {
        page: pagination.page,
        ...filters
      }
      const res = await api.get('/products', { params })
      setProducts(res.data.products)
      setPagination(res.data.pagination)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const categories = ['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Bangles', 'Pendants', 'Chains', 'Sets']
  const metals = ['Gold', 'Silver', 'Platinum', 'Diamond']
  const purities = ['22K', '18K', '14K', '24K', '925', '999']
  const occasions = ['Bridal', 'Daily Wear', 'Festive', 'Office', 'Party', 'Casual']
  const styles = ['Traditional', 'Minimal', 'Contemporary', 'Heritage', 'Statement']

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-72 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-md p-6 sticky top-20 space-y-6">
            <h2 className="text-xl font-semibold">Filters</h2>
            
            {/* Search */}
            <div>
              <label className="block text-sm font-medium mb-2">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search products..."
                className="input-field"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="input-field"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Metal */}
            <div>
              <label className="block text-sm font-medium mb-2">Metal</label>
              <select
                value={filters.metal}
                onChange={(e) => handleFilterChange('metal', e.target.value)}
                className="input-field"
              >
                <option value="">All Metals</option>
                {metals.map(metal => (
                  <option key={metal} value={metal}>{metal}</option>
                ))}
              </select>
            </div>

            {/* Purity */}
            <div>
              <label className="block text-sm font-medium mb-2">Purity</label>
              <select
                value={filters.purity}
                onChange={(e) => handleFilterChange('purity', e.target.value)}
                className="input-field"
              >
                <option value="">All Purity</option>
                {purities.map(purity => (
                  <option key={purity} value={purity}>{purity}</option>
                ))}
              </select>
            </div>

            {/* Occasion */}
            <div>
              <label className="block text-sm font-medium mb-2">Occasion</label>
              <select
                value={filters.occasion}
                onChange={(e) => handleFilterChange('occasion', e.target.value)}
                className="input-field"
              >
                <option value="">Any</option>
                {occasions.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            {/* Style */}
            <div>
              <label className="block text-sm font-medium mb-2">Style</label>
              <select
                value={filters.style}
                onChange={(e) => handleFilterChange('style', e.target.value)}
                className="input-field"
              >
                <option value="">Any</option>
                {styles.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            {/* Weight range */}
            <div>
              <label className="block text-sm font-medium mb-2">Weight (grams)</label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="Min"
                  value={filters.minWeight}
                  onChange={(e) => handleFilterChange('minWeight', e.target.value)}
                  className="input-field"
                />
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="Max"
                  value={filters.maxWeight}
                  onChange={(e) => handleFilterChange('maxWeight', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <button
              onClick={() => setFilters({ category: '', metal: '', purity: '', occasion: '', style: '', minWeight: '', maxWeight: '', search: '', sort: 'newest' })}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </aside>

        {/* Products Grid */}
        <main className="flex-1">
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-[#7f1d4a]/60 mb-2">Premium Collection</p>
                <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#7f1d4a] mb-2">Our Products</h1>
                <div className="w-20 h-1 bg-gold-500"></div>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-gray-600 font-medium">
                  Showing <span className="text-[#7f1d4a] font-bold">{products.length}</span> products
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Sort by:</label>
              <select
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="input-field w-48"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="bestseller">Bestseller</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No products found</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <Link
                    key={product._id}
                    to={`/products/${product._id}`}
                    className="card group relative"
                  >
                    {product.badges?.length > 0 && (
                      <div className="absolute top-3 left-3 flex flex-wrap gap-2 z-10">
                        {product.badges.slice(0, 2).map((badge, idx) => (
                          <span key={idx} className="badge-gold">
                            {badge}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="aspect-square overflow-hidden bg-gray-100">
                      <img
                        src={product.images?.[0]?.url || 'https://via.placeholder.com/400'}
                        alt={product.name}
                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-2">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">
                        {product.metal} {product.purity} • {product.weight}g
                      </p>
                      <p className="text-xl font-bold text-gold-600">
                        ₹{product.price?.toLocaleString() || '0'}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center items-center space-x-2 mt-8">
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    disabled={pagination.page === 1}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="px-4">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    disabled={pagination.page === pagination.pages}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default Products

