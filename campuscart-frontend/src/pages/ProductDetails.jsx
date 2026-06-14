// campuscart-frontend/src/pages/ProductDetails.jsx

import { useState, useEffect }          from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth }                      from '../context/AuthContext';
// eslint-disable-next-line no-unused-vars
import { useWishlist }                  from '../context/WishlistContext';
import { productAPI }                   from '../api/product.api';
import { chatAPI }                      from '../api/chat.api';
import WishlistButton                   from '../components/product/WishlistButton';
import ProductCard                      from '../components/product/ProductCard';

const CONDITION_LABELS = {
  'new':      { label: 'New',       color: 'bg-green-50 text-green-700'  },
  'like-new': { label: 'Like new',  color: 'bg-teal-50  text-teal-700'   },
  'good':     { label: 'Good',      color: 'bg-blue-50  text-blue-700'   },
  'fair':     { label: 'Fair',      color: 'bg-yellow-50 text-yellow-700'},
  'poor':     { label: 'Poor',      color: 'bg-red-50   text-red-700'    },
};

const ProductDetails = () => {
  const { id }                          = useParams();
  const { user }                        = useAuth();
  const navigate                        = useNavigate();
  const [product,   setProduct]         = useState(null);
  const [related,   setRelated]         = useState([]);
  const [loading,   setLoading]         = useState(true);
  const [activeImg, setActiveImg]       = useState(0);
  const [contacting,setContacting]      = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [prodRes, relRes] = await Promise.all([
          productAPI.getById(id),
          productAPI.getRelated(id),
        ]);
        setProduct(prodRes.data.data.product);
        setRelated(relRes.data.data.products);
        setActiveImg(0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleContactSeller = async () => {
    if (!user) { navigate('/login'); return; }
    setContacting(true);
    try {
      const res = await chatAPI.getOrCreateConversation(
        product.seller._id,
        product._id
      );
      navigate(`/chat/${res.data.data.conversation._id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setContacting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-square bg-gray-200 rounded-xl" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-3/4" />
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-gray-500 mb-4">Product not found</p>
        <Link to="/products" className="btn-primary">Browse products</Link>
      </div>
    );
  }

  const cond      = CONDITION_LABELS[product.condition];
  const discount  = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;
  const isOwner   = user?._id === product.seller?._id;
  const coverImg  = product.images?.[activeImg]?.url || '/placeholder-product.png';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">

      {/* Breadcrumb */}
      <nav className="text-xs text-gray-400 mb-6 flex items-center gap-2">
        <Link to="/products" className="hover:text-gray-600">Products</Link>
        <span>›</span>
        <span className="capitalize">{product.category}</span>
        <span>›</span>
        <span className="text-gray-600 truncate max-w-[200px]">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">

        {/* Image gallery */}
        <div>
          <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 mb-3">
            <img src={coverImg} alt={product.title}
                 className="w-full h-full object-cover" />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-colors
                    ${i === activeImg ? 'border-primary-500' : 'border-transparent'}`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div>
          {/* Status + condition */}
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${cond?.color}`}>
              {cond?.label}
            </span>
            <span className="text-xs text-gray-400 capitalize">{product.category}</span>
            {product.status === 'sold' && (
              <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-medium">
                Sold
              </span>
            )}
          </div>

          <h1 className="text-2xl font-medium text-gray-900 mb-3 leading-snug">
            {product.title}
          </h1>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-medium text-gray-900">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <>
                <span className="text-base text-gray-400 line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="text-sm text-green-600 font-medium">
                  {discount}% off
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed mb-5">
            {product.description}
          </p>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-5">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  to={`/products?search=${tag}`}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5
                             rounded-full hover:bg-gray-200 transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Meta */}
          <div className="space-y-2 text-sm text-gray-500 mb-6 pb-6
                          border-b border-gray-100">
            {product.location && (
              <p className="flex items-center gap-2">
                <span>📍</span>{product.location}
              </p>
            )}
            <p className="flex items-center gap-2">
              <span>👁</span>{product.views} views
            </p>
            <p className="flex items-center gap-2">
              <span>📅</span>
              Listed {new Date(product.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </p>
          </div>

          {/* Seller card */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 mb-5">
            <div className="w-10 h-10 rounded-full bg-primary-100 overflow-hidden
                            flex items-center justify-center flex-shrink-0">
              {product.seller?.avatar ? (
                <img src={product.seller.avatar} alt={product.seller.name}
                     className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary-600 font-medium">
                  {product.seller?.name?.[0]?.toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">
                {product.seller?.name}
              </p>
              <p className="text-xs text-gray-400">{product.seller?.college}</p>
            </div>
            <Link
              to={`/users/${product.seller?._id}/public`}
              className="text-xs text-primary-600 hover:underline flex-shrink-0"
            >
              View profile
            </Link>
          </div>

          {/* Action buttons */}
          {!isOwner && product.status === 'active' && (
            <div className="flex gap-3">
              <button
                onClick={handleContactSeller}
                disabled={contacting}
                className="btn-primary flex-1 py-2.5 text-sm"
              >
                {contacting ? 'Opening chat...' : '💬 Contact seller'}
              </button>
              <WishlistButton productId={product._id} size="lg" />
            </div>
          )}

          {/* Owner actions */}
          {isOwner && (
            <div className="flex gap-3">
              <Link to={`/products/${product._id}/edit`}
                    className="btn-secondary flex-1 text-sm py-2.5 text-center">
                Edit listing
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-base font-medium text-gray-900 mb-4">
            Similar listings
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;