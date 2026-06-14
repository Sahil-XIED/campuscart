// campuscart-frontend/src/pages/admin/ManageProducts.jsx

import { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../api/admin.api';
import useDebounce  from '../../hooks/useDebounce';
import Pagination   from '../../components/common/Pagination';

const STATUS_STYLES = {
  active:   'bg-green-50 text-green-700',
  sold:     'bg-blue-50 text-blue-700',
  inactive: 'bg-gray-100 text-gray-600',
};

const ManageProducts = () => {
  const [products,   setProducts]   = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [catFilter,  setCatFilter]  = useState('');
  const [statFilter, setStatFilter] = useState('');
  const [page,       setPage]       = useState(1);
  const [actionId,   setActionId]   = useState(null);

  const debouncedSearch = useDebounce(search, 400);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (debouncedSearch) params.search   = debouncedSearch;
      if (catFilter)       params.category = catFilter;
      if (statFilter)      params.status   = statFilter;

      const { data } = await adminAPI.getProducts(params);
      setProducts(data.data.products);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, catFilter, statFilter, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleStatusChange = async (productId, status) => {
    setActionId(productId);
    try {
      await adminAPI.updateProductStatus(productId, status);
      setProducts((prev) =>
        prev.map((p) => p._id === productId ? { ...p, status } : p)
      );
    } catch (err) {
      console.error(err);
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Permanently delete this listing?')) return;
    setActionId(productId);
    try {
      await adminAPI.deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
    } catch (err) {
      console.error(err);
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-xl font-medium text-gray-900 mb-6">Manage products</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="input-field w-64"
        />
        <select
          value={catFilter}
          onChange={(e) => { setCatFilter(e.target.value); setPage(1); }}
          className="input-field w-40"
        >
          <option value="">All categories</option>
          {['books','notes','electronics','lab-equipment',
            'hostel-items','stationery','sports','other'].map((c) => (
            <option key={c} value={c} className="capitalize">{c}</option>
          ))}
        </select>
        <select
          value={statFilter}
          onChange={(e) => { setStatFilter(e.target.value); setPage(1); }}
          className="input-field w-36"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="sold">Sold</option>
          <option value="inactive">Inactive</option>
        </select>
        <p className="text-sm text-gray-400 self-center ml-auto">
          {pagination?.total ?? 0} products
        </p>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Product</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Seller</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Price</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Listed</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : products.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                        {product.images?.[0]?.url && (
                          <img src={product.images[0].url} alt=""
                               className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate max-w-[180px]">
                          {product.title}
                        </p>
                        <p className="text-xs text-gray-400 capitalize">{product.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {product.seller?.name || '—'}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    ₹{product.price?.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={product.status}
                      disabled={actionId === product._id}
                      onChange={(e) => handleStatusChange(product._id, e.target.value)}
                      className={`text-xs border rounded px-2 py-1 cursor-pointer
                                  focus:outline-none focus:ring-1 focus:ring-primary-500
                                  ${STATUS_STYLES[product.status]} disabled:opacity-50`}
                    >
                      <option value="active">Active</option>
                      <option value="sold">Sold</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {new Date(product.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short',
                    })}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(product._id)}
                      disabled={actionId === product._id}
                      className="text-xs px-2 py-1 rounded border border-gray-200
                                 text-gray-500 hover:bg-red-50 hover:text-red-500
                                 hover:border-red-200 transition-colors disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        pagination={pagination}
        onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0 }); }}
      />
    </div>
  );
};

export default ManageProducts;