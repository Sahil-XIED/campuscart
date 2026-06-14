// src/components/product/FilterPanel.jsx

const CATEGORIES = [
  { value: '',              label: 'All categories' },
  { value: 'books',         label: 'Books' },
  { value: 'notes',         label: 'Notes' },
  { value: 'electronics',   label: 'Electronics' },
  { value: 'lab-equipment', label: 'Lab equipment' },
  { value: 'hostel-items',  label: 'Hostel items' },
  { value: 'stationery',    label: 'Stationery' },
  { value: 'sports',        label: 'Sports' },
  { value: 'other',         label: 'Other' },
];

const CONDITIONS = [
  { value: '',         label: 'Any condition' },
  { value: 'new',      label: 'New' },
  { value: 'like-new', label: 'Like new' },
  { value: 'good',     label: 'Good' },
  { value: 'fair',     label: 'Fair' },
  { value: 'poor',     label: 'Poor' },
];

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest first' },
  { value: 'oldest',     label: 'Oldest first' },
  { value: 'price_asc',  label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'views',      label: 'Most viewed' },
];

/**
 * FilterPanel renders all filter controls.
 * It is "controlled" — all values come from the parent (useProducts hook)
 * and all changes go back up via updateFilter callback.
 *
 * This makes the URL the single source of truth.
 */
const FilterPanel = ({
  category, condition, minPrice, maxPrice, sort,
  updateFilter, clearAllFilters, activeFilterCount,
}) => {
  return (
    <div className="card p-4 space-y-5">
      {/* Header with clear button */}
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-gray-900 text-sm">Filters</h3>
        {activeFilterCount > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            Clear all ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Sort */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
          Sort by
        </label>
        <select
          value={sort}
          onChange={(e) => updateFilter('sort', e.target.value)}
          className="input-field text-sm"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
          Category
        </label>
        <div className="space-y-1.5">
          {CATEGORIES.map((cat) => (
            <label key={cat.value} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="category"
                value={cat.value}
                checked={category === cat.value}
                onChange={() => updateFilter('category', cat.value)}
                className="text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900">
                {cat.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Condition */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
          Condition
        </label>
        <select
          value={condition}
          onChange={(e) => updateFilter('condition', e.target.value)}
          className="input-field text-sm"
        >
          {CONDITIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* Price range */}
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
          Price range (₹)
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            min={0}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            className="input-field text-sm w-full"
          />
          <span className="text-gray-400 text-sm flex-shrink-0">to</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            min={0}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            className="input-field text-sm w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;