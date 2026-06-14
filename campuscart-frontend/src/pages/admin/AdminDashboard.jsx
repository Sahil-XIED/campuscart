// campuscart-frontend/src/pages/admin/AdminDashboard.jsx

import { useState, useEffect } from 'react';
import { Link }                from 'react-router-dom';
import { adminAPI }            from '../../api/admin.api';
import StatCard                from '../../components/admin/StatCard';

const AdminDashboard = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: res } = await adminAPI.getDashboard();
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="w-10 h-10 bg-gray-200 rounded-lg mb-3" />
              <div className="h-6 bg-gray-200 rounded w-16 mb-1" />
              <div className="h-3 bg-gray-200 rounded w-24" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const { stats, recentUsers, recentProducts, categoryStats } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-medium text-gray-900">Admin dashboard</h1>
        <div className="flex gap-2">
          <Link to="/admin/users"    className="btn-secondary text-sm">Manage users</Link>
          <Link to="/admin/products" className="btn-secondary text-sm">Manage products</Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total users"    value={stats.totalUsers}    color="blue"   />
        <StatCard label="Total products" value={stats.totalProducts} color="purple" />
        <StatCard label="Active listings" value={stats.activeProducts} color="green" />
        <StatCard label="Sold items"     value={stats.soldProducts}  color="amber"  />
        <StatCard label="Messages sent"  value={stats.totalMessages} color="red"    />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent users */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">Recent users</p>
            <Link to="/admin/users" className="text-xs text-primary-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentUsers.map((user) => (
              <div key={user._id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex-shrink-0
                                flex items-center justify-center overflow-hidden">
                  {user.avatar
                    ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    : <span className="text-primary-600 text-xs font-medium">
                        {user.name[0].toUpperCase()}
                      </span>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!user.isActive && (
                    <span className="text-xs bg-red-50 text-red-600 px-1.5 py-0.5 rounded">
                      Banned
                    </span>
                  )}
                  {user.role === 'admin' && (
                    <span className="text-xs bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded">
                      Admin
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent products */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">Recent listings</p>
            <Link to="/admin/products" className="text-xs text-primary-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentProducts.map((product) => (
              <div key={product._id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-10 h-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                  {product.images?.[0]?.url && (
                    <img
                      src={product.images[0].url}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 truncate">{product.title}</p>
                  <p className="text-xs text-gray-400">
                    ₹{product.price} · {product.category}
                  </p>
                </div>
                <span className={`text-xs px-1.5 py-0.5 rounded capitalize ${
                  product.status === 'active'   ? 'bg-green-50 text-green-700' :
                  product.status === 'sold'     ? 'bg-blue-50 text-blue-700'   :
                                                  'bg-gray-100 text-gray-600'
                }`}>
                  {product.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">Listings by category</p>
          </div>
          <div className="px-4 py-3 space-y-3">
            {categoryStats.map(({ _id, count }) => {
              const max = categoryStats[0]?.count || 1;
              const pct = Math.round((count / max) * 100);
              return (
                <div key={_id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-600 capitalize">{_id}</span>
                    <span className="text-gray-400">{count}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;