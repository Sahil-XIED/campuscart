// campuscart-frontend/src/pages/Dashboard.jsx

import { useState, useEffect }         from 'react';
import { Link }                        from 'react-router-dom';
import { motion }                      from 'framer-motion';
import { useAuth }                     from '../context/AuthContext';
import { userAPI }                     from '../api/user.api';
import ProductCard                     from '../components/product/ProductCard';
import { DashboardSkeleton }           from '../components/common/Skeleton';
import PageTransition                  from '../components/common/PageTransition';

const fadeUp = {
  hidden:  { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.4, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

// Animated counter
const Counter = ({ target }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1200;
    const start    = Date.now();
    const tick = () => {
      const progress = Math.min((Date.now() - start) / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * ease));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target]);

  return <>{count}</>;
};

const StatCard = ({ label, value, color, icon, delay }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    custom={delay}
    variants={fadeUp}
    className="bg-white rounded-2xl border border-gray-100 p-5"
  >
    <div className="flex items-center justify-between mb-3">
      <span className="text-2xl">{icon}</span>
      <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${color}`}>
        live
      </span>
    </div>
    <div className={`text-3xl font-semibold mb-1 ${color.replace('bg-', 'text-').replace('-50', '-700').replace('text-', '')}`}
         style={{ color: undefined }}>
      <span className="text-gray-900">
        <Counter target={value} />
      </span>
    </div>
    <p className="text-xs text-gray-500">{label}</p>
  </motion.div>
);

const Dashboard = () => {
  const { user }              = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getDashboard()
      .then((res) => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const quickLinks = [
    { label: 'Browse',          to: '/products',        emoji: '🛒' },
    { label: 'Wishlist',        to: '/wishlist',         emoji: '❤️' },
    { label: 'Messages',        to: '/chat',             emoji: '💬' },
    { label: 'Edit profile',    to: '/profile',          emoji: '👤' },
  ];

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1,  y: 0  }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1,   opacity: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              className="w-14 h-14 rounded-2xl bg-primary-100 overflow-hidden
                         flex items-center justify-center border border-primary-200"
            >
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name}
                     className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary-600 font-semibold text-xl">
                  {user?.name?.[0]?.toUpperCase()}
                </span>
              )}
            </motion.div>
            <div>
              <motion.h1
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0   }}
                transition={{ delay: 0.15 }}
                className="text-h3 text-gray-900"
              >
                Hey, {user?.name?.split(' ')[0]} 👋
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-sm text-gray-500"
              >
                {user?.college || 'CampusCart'}
              </motion.p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1   }}
            transition={{ delay: 0.2 }}
          >
            <Link to="/products/create" className="btn-primary rounded-xl">
              + New listing
            </Link>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <StatCard
            label="Total listings"
            value={data?.stats?.totalListings ?? 0}
            color="bg-primary-50 text-primary-600"
            icon="📦" delay={0}
          />
          <StatCard
            label="Active now"
            value={data?.stats?.activeListings ?? 0}
            color="bg-green-50 text-green-600"
            icon="✅" delay={1}
          />
          <StatCard
            label="Sold"
            value={data?.stats?.soldListings ?? 0}
            color="bg-blue-50 text-blue-600"
            icon="🎉" delay={2}
          />
        </div>

        {/* Quick links */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          className="grid grid-cols-4 gap-3 mb-8"
        >
          {quickLinks.map((link, i) => (
            <motion.div key={link.to} variants={fadeUp} custom={i}>
              <Link to={link.to}
                className="card hover:shadow-card-md transition-all duration-200
                           p-4 flex flex-col items-center gap-2 text-center
                           hover:-translate-y-0.5 group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform duration-200">
                  {link.emoji}
                </span>
                <span className="text-xs font-medium text-gray-600 group-hover:text-gray-900">
                  {link.label}
                </span>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* Recent listings */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-h4 text-gray-900">Recent listings</h2>
            <Link to="/products/user/my-listings"
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all →
            </Link>
          </div>

          {!data?.recentListings?.length ? (
            <div className="card p-14 text-center">
              <div className="text-5xl mb-4 opacity-30">📭</div>
              <p className="text-gray-500 text-sm mb-5">No listings yet</p>
              <Link to="/products/create" className="btn-primary rounded-xl text-sm">
                Create your first listing
              </Link>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
              className="grid grid-cols-2 sm:grid-cols-3 gap-4"
            >
              {data.recentListings.map((product, i) => (
                <motion.div key={product._id} variants={fadeUp} custom={i}>
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </PageTransition>
  );
};

export default Dashboard;