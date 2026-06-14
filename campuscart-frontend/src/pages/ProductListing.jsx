// src/pages/ProductListing.jsx

import useProducts from '../hooks/useProducts';
import SearchBar   from '../components/product/SearchBar';
import FilterPanel from '../components/product/FilterPanel';
import ProductCard from '../components/product/ProductCard';
import Pagination  from '../components/common/Pagination';

const ProductListing = () => {
  const {
    products, pagination, loading, error,
    inputValue, category, condition, minPrice, maxPrice, sort,
    activeFilterCount,
    setInputValue, updateFilter, clearAllFilters, goToPage,
  } = useProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Search bar — full width on top */}
      <div className="mb-6">
        <SearchBar
          value={inputValue}
          onChange={setInputValue}
        />
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters — hidden on mobile, shown on md+ */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <FilterPanel
            category={category}
            condition={condition}
            minPrice={minPrice}
            maxPrice={maxPrice}
            sort={sort}
            activeFilterCount={activeFilterCount}
            updateFilter={updateFilter}
            clearAllFilters={clearAllFilters}
          />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {/* Results header */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {loading ? 'Searching…' : `${pagination?.total ?? 0} results`}
            </p>
            {/* Mobile: sort dropdown inline */}
            <select
              value={sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="md:hidden input-field text-sm w-auto"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price ↑</option>
              <option value="price_desc">Price ↓</option>
              <option value="views">Popular</option>
            </select>
          </div>

          {/* Error state */}
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-100 p-4 text-sm text-red-700 mb-4">
              {error}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="card animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && products.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <svg className="w-12 h-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p className="text-gray-500 text-sm mb-1">No products found</p>
              <p className="text-gray-400 text-xs mb-4">Try different keywords or filters</p>
              {activeFilterCount > 0 && (
                <button onClick={clearAllFilters} className="btn-primary text-xs">
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Product grid */}
          {!loading && products.length > 0 && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <Pagination pagination={pagination} onPageChange={goToPage} />
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProductListing;