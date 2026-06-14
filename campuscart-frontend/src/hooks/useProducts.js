// src/hooks/useProducts.js

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../api/product.api';
import useDebounce from './useDebounce';

/**
 * Central hook for the product listing + search page.
 *
 * Why put all this logic in a hook instead of the component?
 * - The component file stays clean — just JSX
 * - The logic is reusable across different page layouts
 * - Easier to test in isolation
 *
 * The hook uses URL search params as its state store.
 * This means:
 * - Refreshing the page keeps your filters
 * - Sharing the URL shares your exact search state
 * - Browser back/forward navigation works correctly
 */
const useProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read current filter state from URL
  const searchQuery = searchParams.get('search')   || '';
  const category    = searchParams.get('category') || '';
  const condition   = searchParams.get('condition')|| '';
  const minPrice    = searchParams.get('minPrice') || '';
  const maxPrice    = searchParams.get('maxPrice') || '';
  const sort        = searchParams.get('sort')     || 'newest';
  const page        = parseInt(searchParams.get('page') || '1');

  // Local state for the search input (before debounce)
  const [inputValue, setInputValue] = useState(searchQuery);

  // Debounced search — only triggers API call 400ms after typing stops
  const debouncedSearch = useDebounce(inputValue, 400);

  // API state
  const [products,   setProducts]   = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);

  // ── Fetch products whenever URL params change ───────────────────────────
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {};
      if (debouncedSearch) params.search   = debouncedSearch;
      if (category)        params.category = category;
      if (condition)       params.condition= condition;
      if (minPrice)        params.minPrice = minPrice;
      if (maxPrice)        params.maxPrice = maxPrice;
      if (sort)            params.sort     = sort;
      params.page  = page;
      params.limit = 12;

      const { data } = await productAPI.getAll(params);
      setProducts(data.data.products);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, condition, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, [fetchProducts]);
  // ── When debounced search changes, update URL and reset to page 1 ───────
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    } else {
      params.delete('search');
    }
    params.set('page', '1'); // reset to page 1 on new search
    setSearchParams(params, { replace: true });
  [debouncedSearch]});

  // ── Filter update helpers ─────────────────────────────────────────────────
  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1'); // always reset to page 1 when filters change
    setSearchParams(params);
  };

  const clearAllFilters = () => {
    setInputValue('');
    setSearchParams({});
  };

  const goToPage = (newPage) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(newPage));
    setSearchParams(params);
    // Scroll to top when changing page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Count active filters for the "X filters active" badge
  const activeFilterCount = [category, condition, minPrice, maxPrice]
    .filter(Boolean).length;

  return {
    // State
    products,
    pagination,
    loading,
    error,
    // Current filter values (for controlled inputs)
    inputValue,
    searchQuery,
    category,
    condition,
    minPrice,
    maxPrice,
    sort,
    page,
    activeFilterCount,
    // Actions
    setInputValue,
    updateFilter,
    clearAllFilters,
    goToPage,
    refetch: fetchProducts,
  };
};

export default useProducts;