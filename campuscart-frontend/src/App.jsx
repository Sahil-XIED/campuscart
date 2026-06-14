// campuscart-frontend/src/App.jsx

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AnimatePresence }    from 'framer-motion';
import PageTransition         from './components/common/PageTransition';

// ─── Layouts & Guards ─────────────────────────────────────────────────────────
import AdminRoute from './components/admin/AdminRoute';

// ─── Public pages ─────────────────────────────────────────────────────────────
import Landing        from './pages/Landing';
import Login          from './pages/Login';
import Register       from './pages/Register';
import ProductListing from './pages/ProductListing';
import ProductDetails from './pages/ProductDetails';

// ─── Protected pages ──────────────────────────────────────────────────────────
import Dashboard    from './pages/Dashboard';
import Profile      from './pages/Profile';
import CreateProduct from './pages/CreateProduct';
import EditProduct  from './pages/EditProduct';
import Chat         from './pages/Chat';
import Wishlist     from './pages/Wishlist';
import Notifications from './pages/Notifications';

// ─── Admin pages ──────────────────────────────────────────────────────────────
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers    from './pages/admin/ManageUsers';
import ManageProducts from './pages/admin/ManageProducts';

// ─── Common components ────────────────────────────────────────────────────────
import Navbar from './components/common/Navbar';

// ─── Protected route wrapper ──────────────────────────────────────────────────
/**
 * Redirects unauthenticated users to /login.
 * Keeps the intended destination in state so after login
 * the user is sent back to where they were going.
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-6 h-6 border-2 border-primary-600
                        border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// ─── App ──────────────────────────────────────────────────────────────────────
const App = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar is shown on every page */}
      <Navbar />

      <main>
        <Routes>

          {/* ── Public routes ──────────────────────────────────────────── */}
          <Route path="/" element={
  <PageTransition><Landing /></PageTransition>
} />
          <Route path="/"         element={<Landing />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Product browsing — public, no auth required */}
          <Route path="/products"     element={<ProductListing />} />
          <Route path="/products/:id" element={<ProductDetails />} />

          {/* ── Protected routes (login required) ──────────────────────── */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute><Profile /></ProtectedRoute>
          } />

          <Route path="/products/create" element={
            <ProtectedRoute><CreateProduct /></ProtectedRoute>
          } />

          <Route path="/products/:id/edit" element={
            <ProtectedRoute><EditProduct /></ProtectedRoute>
          } />

          {/* Chat — conversationId is optional:
              /chat            → shows conversation list
              /chat/:conversationId → opens a specific chat */}
          <Route path="/chat"                  element={
            <ProtectedRoute><Chat /></ProtectedRoute>
          } />
          <Route path="/chat/:conversationId"  element={
            <ProtectedRoute><Chat /></ProtectedRoute>
          } />

          <Route path="/wishlist" element={
            <ProtectedRoute><Wishlist /></ProtectedRoute>
          } />

          <Route path="/notifications" element={
            <ProtectedRoute><Notifications /></ProtectedRoute>
          } />

          {/* ── Admin routes (admin role required) ─────────────────────── */}
          <Route path="/admin" element={
            <AdminRoute><AdminDashboard /></AdminRoute>
          } />

          <Route path="/admin/users" element={
            <AdminRoute><ManageUsers /></AdminRoute>
          } />

          <Route path="/admin/products" element={
            <AdminRoute><ManageProducts /></AdminRoute>
          } />

          {/* ── 404 fallback ────────────────────────────────────────────── */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </main>
    </div>
  );
};

// ─── 404 Page ─────────────────────────────────────────────────────────────────
const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
    <p className="text-6xl font-medium text-gray-200 mb-4">404</p>
    <p className="text-lg font-medium text-gray-700 mb-2">Page not found</p>
    <p className="text-gray-400 text-sm mb-6">
      The page you are looking for does not exist.
    </p>
    <a href="/" className="btn-primary">Go home</a>
  </div>
);

export default App;