// campuscart-frontend/src/components/common/Navbar.jsx

import { useState, useEffect }          from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence }      from 'framer-motion';
import { useAuth }                      from '../../context/AuthContext';
import NotificationBell                 from './NotificationBell';
import { cn }                           from '../../utils/cn';

const Navbar = () => {
  const { user, logout }        = useAuth();
  const navigate                = useNavigate();
  const location                = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Detect scroll for navbar blur effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const isLanding = location.pathname === '/';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={cn(
      'sticky top-0 z-50 transition-all duration-300',
      scrolled || !isLanding
        ? 'bg-white/90 backdrop-blur-md border-b border-gray-100/80'
        : 'bg-transparent border-b border-transparent'
    )}>
      <div className="section-container h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center
                          justify-center text-white font-bold text-sm">
            CC
          </div>
          <span className={cn(
            'font-semibold text-base transition-colors',
            isLanding && !scrolled ? 'text-white' : 'text-gray-900'
          )}>
            CampusCart
          </span>
        </Link>

        {/* Center nav — desktop */}
        <div className="hidden md:flex items-center gap-1">
          {[
            { to: '/products', label: 'Browse' },
            ...(user ? [
              { to: '/dashboard',       label: 'Dashboard' },
              { to: '/products/create', label: 'Sell' },
            ] : []),
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150',
                location.pathname === item.to
                  ? 'bg-primary-50 text-primary-700'
                  : isLanding && !scrolled
                    ? 'text-white/80 hover:text-white hover:bg-white/10'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <NotificationBell />

              <Link to="/chat"
                className={cn(
                  'p-2 rounded-xl transition-colors',
                  isLanding && !scrolled
                    ? 'text-white/70 hover:text-white hover:bg-white/10'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                )}
                aria-label="Messages"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863
                       9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574
                       3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </Link>

              {/* Avatar dropdown */}
              <div className="relative">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMenuOpen((p) => !p)}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl
                             hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-xl bg-primary-100 overflow-hidden
                                  flex items-center justify-center flex-shrink-0
                                  border border-primary-200">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name}
                           className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-primary-600 text-sm font-medium">
                        {user.name?.[0]?.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <svg className="w-3.5 h-3.5 text-gray-500 hidden sm:block"
                       fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -8 }}
                      animate={{ opacity: 1, scale: 1,    y: 0 }}
                      exit={{    opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 mt-2 w-52 bg-white rounded-2xl
                                 border border-gray-100 shadow-card-lg z-50 overflow-hidden"
                    >
                      {/* User info */}
                      <div className="px-4 py-3 border-b border-gray-50">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>

                      {/* Menu items */}
                      <div className="py-1">
                        {[
                          { to: '/dashboard',       label: 'Dashboard',  icon: '📊' },
                          { to: '/profile',         label: 'Profile',    icon: '👤' },
                          { to: '/wishlist',        label: 'Wishlist',   icon: '❤️' },
                          ...(user.role === 'admin'
                            ? [{ to: '/admin',      label: 'Admin',      icon: '⚙️' }]
                            : []),
                        ].map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm
                                       text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <span className="text-base">{item.icon}</span>
                            {item.label}
                          </Link>
                        ))}
                      </div>

                      {/* Logout */}
                      <div className="border-t border-gray-50 py-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-4 py-2.5
                                     text-sm text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <span className="text-base">🚪</span>
                          Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <Link to="/login"
                className={cn(
                  'text-sm font-medium px-4 py-2 rounded-xl transition-colors',
                  isLanding && !scrolled
                    ? 'text-white/80 hover:text-white hover:bg-white/10'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                )}
              >
                Sign in
              </Link>
              <Link to="/register"
                className="btn-primary text-sm rounded-xl py-2">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;