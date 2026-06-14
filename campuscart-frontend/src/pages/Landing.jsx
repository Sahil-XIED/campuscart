// campuscart-frontend/src/pages/Landing.jsx

// eslint-disable-next-line no-unused-vars
import { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { Link }                from 'react-router-dom';
import { motion, useInView,
         // eslint-disable-next-line no-unused-vars
         useAnimation }        from 'framer-motion';
import { useAuth }             from '../context/AuthContext';

// Lazy load the heavy 3D scene
const HeroScene = lazy(() => import('../components/hero/HeroScene'));

// ── Animation variants ─────────────────────────────────────────────────────
const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

// ── Scroll reveal wrapper ──────────────────────────────────────────────────
const Reveal = ({ children, delay = 0, className = '' }) => {
  const ref  = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      custom={delay}
      variants={fadeUp}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// ── Data ───────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { name: 'Books',         slug: 'books',         icon: '📚', bg: 'bg-blue-50',   text: 'text-blue-700'   },
  { name: 'Notes',         slug: 'notes',         icon: '📝', bg: 'bg-violet-50', text: 'text-violet-700' },
  { name: 'Electronics',   slug: 'electronics',   icon: '💻', bg: 'bg-green-50',  text: 'text-green-700'  },
  { name: 'Lab Equipment', slug: 'lab-equipment', icon: '🔬', bg: 'bg-amber-50',  text: 'text-amber-700'  },
  { name: 'Hostel Items',  slug: 'hostel-items',  icon: '🛏️', bg: 'bg-pink-50',   text: 'text-pink-700'   },
  { name: 'Stationery',    slug: 'stationery',    icon: '✏️', bg: 'bg-teal-50',   text: 'text-teal-700'   },
  { name: 'Bicycles',      slug: 'other',         icon: '🚲', bg: 'bg-orange-50', text: 'text-orange-700' },
  { name: 'Sports',        slug: 'sports',        icon: '⚽', bg: 'bg-red-50',    text: 'text-red-700'    },
];

const STEPS = [
  {
    num: '01',
    title: 'Create your free account',
    desc: 'Sign up in 30 seconds with just your name and email. No verification hassle.',
    icon: '👤',
  },
  {
    num: '02',
    title: 'List your item',
    desc: 'Add photos, write a description, set your price. Go live in under 2 minutes.',
    icon: '📸',
  },
  {
    num: '03',
    title: 'Chat and close the deal',
    desc: 'Buyers message you directly. Meet on campus and exchange safely.',
    icon: '🤝',
  },
];

const STATS = [
  { value: '12,000+', label: 'Students',   sub: 'across 40 colleges'    },
  { value: '50,000+', label: 'Listings',   sub: 'every semester'        },
  { value: '₹2 Cr+',  label: 'Saved',      sub: 'vs buying new'         },
  { value: '4.9 ★',   label: 'Rated',      sub: 'by student community'  },
];

const TESTIMONIALS = [
  {
    name:    'Priya Sharma',
    college: 'IIT Delhi',
    text:    'Sold my entire first-year textbook collection in a week. Earned ₹4,200 that funded half my next semester\'s stationery.',
    avatar:  'P',
    color:   'bg-violet-100 text-violet-700',
  },
  {
    name:    'Arjun Mehta',
    college: 'BITS Pilani',
    text:    'Found a scientific calculator worth ₹2,400 for just ₹600. The seller was in my own hostel block. This is genius.',
    avatar:  'A',
    color:   'bg-blue-100 text-blue-700',
  },
  {
    name:    'Sanya Kapoor',
    college: 'NIT Trichy',
    text:    'The chat feature is so clean. I messaged a senior about their lab coat and had it in hand the same afternoon.',
    avatar:  'S',
    color:   'bg-pink-100 text-pink-700',
  },
];

// ── Landing Page ───────────────────────────────────────────────────────────
const Landing = () => {
  const { user }  = useAuth();
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const heroRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!heroRef.current) return;
    const { left, top, width, height } = heroRef.current.getBoundingClientRect();
    setMouseX(((e.clientX - left) / width  - 0.5) * 2);
    setMouseY(((e.clientY - top)  / height - 0.5) * 2);
  };

  return (
    <div className="min-h-screen overflow-hidden">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        onMouseMove={handleMouseMove}
        className="relative min-h-[92vh] flex items-center
                   bg-gradient-to-br from-slate-950 via-primary-950 to-slate-900
                   overflow-hidden"
      >
        {/* 3D Canvas — full section background */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={null}>
            <HeroScene mouseX={mouseX} mouseY={mouseY} />
          </Suspense>
        </div>

        {/* Radial gradient overlay for text readability */}
        <div className="absolute inset-0 z-10
                        bg-[radial-gradient(ellipse_at_center,_transparent_30%,_rgba(15,15,25,0.85)_100%)]" />

        {/* Content */}
        <div className="section-container relative z-20 py-32">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-3xl"
          >
            <motion.div variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5
                               rounded-full border border-white/20 bg-white/10
                               backdrop-blur-sm text-white/80 text-sm font-medium mb-8">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse-soft" />
                Exclusively for college students
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="text-5xl sm:text-6xl lg:text-7xl font-semibold
                         text-white leading-[1.05] tracking-tight mb-6"
            >
              Buy, Sell &{' '}
              <span className="text-transparent bg-clip-text
                               bg-gradient-to-r from-primary-300 to-violet-300">
                Save
              </span>
              <br />Within Your Campus
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="text-lg text-white/60 leading-relaxed max-w-xl mb-10"
            >
              CampusCart helps students buy and sell books, gadgets, notes, and
              essentials safely within their college community.
            </motion.p>

            <motion.div variants={fadeUp} custom={3}
              className="flex flex-col sm:flex-row gap-3">
              <Link to={user ? '/products/create' : '/register'}
                className="btn-primary text-base px-7 py-3.5 rounded-2xl
                           bg-primary-500 hover:bg-primary-400
                           shadow-lg shadow-primary-900/40">
                Start selling
              </Link>
              <Link to="/products"
                className="btn-secondary text-base px-7 py-3.5 rounded-2xl
                           bg-white/10 hover:bg-white/15 border-white/20
                           text-white backdrop-blur-sm">
                Explore products
              </Link>
            </motion.div>

            {/* Social proof */}
            <motion.div variants={fadeUp} custom={4}
              className="flex items-center gap-4 mt-10">
              <div className="flex -space-x-2">
                {['P','R','S','A','K'].map((l, i) => (
                  <div key={i}
                    className="w-8 h-8 rounded-full border-2 border-slate-900
                               flex items-center justify-center text-xs font-medium
                               text-white"
                    style={{ background: ['#818cf8','#34d399','#f472b6','#fb923c','#60a5fa'][i] }}
                  >
                    {l}
                  </div>
                ))}
              </div>
              <p className="text-white/50 text-sm">
                <span className="text-white font-medium">12,000+</span> students already saving
              </p>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 z-20
                        bg-gradient-to-t from-gray-50 to-transparent" />
      </section>

      {/* ── Categories ────────────────────────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="section-container">
          <Reveal className="text-center mb-12">
            <h2 className="text-h2 text-gray-900 mb-3">Browse by category</h2>
            <p className="text-gray-500 text-sm">Everything students need, all in one place</p>
          </Reveal>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {CATEGORIES.map((cat, i) => (
              <motion.div key={cat.slug} variants={fadeUp} custom={i * 0.5}>
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="card-hover flex items-center gap-3 p-4 group"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center
                                   justify-center text-xl flex-shrink-0
                                   ${cat.bg} group-hover:scale-110
                                   transition-transform duration-200`}>
                    {cat.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-700
                                   group-hover:text-gray-900 transition-colors">
                    {cat.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="section-container">
          <Reveal className="text-center mb-16">
            <span className="pill bg-primary-50 text-primary-700 mb-4 inline-flex">
              Simple process
            </span>
            <h2 className="text-h2 text-gray-900 mb-3">How CampusCart works</h2>
            <p className="text-gray-500 max-w-md mx-auto text-sm leading-relaxed">
              From listing to sold in minutes. No complicated steps, no hidden fees.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-[calc(16.7%+2rem)]
                            right-[calc(16.7%+2rem)] h-px bg-gray-100 z-0" />

            {STEPS.map((step, i) => (
              <Reveal key={i} delay={i * 0.15} className="relative z-10">
                <div className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-primary-50
                                  flex items-center justify-center text-2xl
                                  mx-auto mb-5 border border-primary-100">
                    {step.icon}
                  </div>
                  <div className="text-xs font-semibold text-primary-500
                                  tracking-widest mb-2 uppercase">
                    Step {step.num}
                  </div>
                  <h3 className="text-h4 text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">
                    {step.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-primary-600">
        <div className="section-container">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
          >
            {STATS.map((stat, i) => (
              <motion.div key={i} variants={fadeUp} custom={i * 0.5}>
                <div className="text-4xl font-semibold text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-primary-200 font-medium text-sm mb-0.5">
                  {stat.label}
                </div>
                <div className="text-primary-300/70 text-xs">{stat.sub}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────── */}
      <section className="py-24 bg-gray-50">
        <div className="section-container">
          <Reveal className="text-center mb-16">
            <span className="pill bg-green-50 text-green-700 mb-4 inline-flex">
              Student stories
            </span>
            <h2 className="text-h2 text-gray-900 mb-3">What students say</h2>
          </Reveal>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} variants={fadeUp} custom={i * 0.15}>
                <div className="card p-6 h-full flex flex-col">
                  <p className="text-sm text-gray-600 leading-relaxed mb-5 flex-1">
                    "{t.text}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center
                                     justify-center text-sm font-medium ${t.color}`}>
                      {t.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t.name}</p>
                      <p className="text-xs text-gray-400">{t.college}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────── */}
      {!user && (
        <section className="py-24 bg-white">
          <div className="section-container text-center">
            <Reveal>
              <div className="max-w-xl mx-auto">
                <h2 className="text-h1 text-gray-900 mb-4">
                  Ready to start saving?
                </h2>
                <p className="text-gray-500 mb-8 leading-relaxed">
                  Join 12,000+ students already buying and selling smarter.
                  Free forever.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/register" className="btn-primary text-base px-8 py-3.5 rounded-2xl">
                    Create free account
                  </Link>
                  <Link to="/products" className="btn-secondary text-base px-8 py-3.5 rounded-2xl">
                    Browse products
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-100 py-10 bg-white">
        <div className="section-container">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <p className="font-semibold text-primary-600 text-lg mb-1">CampusCart</p>
              <p className="text-xs text-gray-400">The student marketplace. Free to use.</p>
            </div>
            <div className="flex items-center gap-6 text-xs text-gray-400">
              <Link to="/products"  className="hover:text-gray-600 transition-colors">Browse</Link>
              <Link to="/register"  className="hover:text-gray-600 transition-colors">Sign up</Link>
              <Link to="/login"     className="hover:text-gray-600 transition-colors">Login</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;