// campuscart-frontend/src/components/product/ProductCard.jsx

import { Link }            from 'react-router-dom';
import { motion }          from 'framer-motion';
import WishlistButton      from './WishlistButton';
import { cn }              from '../../utils/cn';

const CONDITION_STYLES = {
  'new':      'bg-green-50  text-green-700',
  'like-new': 'bg-teal-50   text-teal-700',
  'good':     'bg-blue-50   text-blue-700',
  'fair':     'bg-amber-50  text-amber-700',
  'poor':     'bg-red-50    text-red-700',
};

const timeAgo = (dateStr) => {
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 60)  return `${mins}m`;
  if (hours < 24)  return `${hours}h`;
  if (days  < 30)  return `${days}d`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day:'numeric', month:'short' });
};

const ProductCard = ({ product }) => {
  const {
    _id, title, price, originalPrice,
    images, category, condition,
    seller, createdAt, status,
  } = product;

  const discount = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : null;

  const cover = images?.[0]?.url || null;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="product-card"
    >
      <Link to={`/products/${_id}`} className="block">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
          {cover ? (
            <img
              src={cover}
              alt={title}
              loading="lazy"
              className="w-full h-full object-cover
                         group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-4xl opacity-20">📦</span>
            </div>
          )}

          {/* Overlay badges */}
          <div className="absolute top-2.5 left-2.5 flex gap-1.5">
            {discount && status !== 'sold' && (
              <span className="pill bg-green-600 text-white text-[10px]">
                {discount}% off
              </span>
            )}
          </div>

          {/* Wishlist */}
          <div className="absolute top-2 right-2">
            <WishlistButton productId={_id} size="sm" />
          </div>

          {/* Sold overlay */}
          {status === 'sold' && (
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]
                            flex items-center justify-center">
              <span className="pill bg-white/90 text-gray-900 text-xs font-medium
                               backdrop-blur-sm">
                Sold
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3.5">
          {/* Meta row */}
          <div className="flex items-center gap-1.5 mb-1.5">
            <span className="text-[11px] text-gray-400 capitalize">{category}</span>
            <span className="text-gray-200 text-[10px]">•</span>
            <span className={cn(
              'text-[10px] font-medium px-1.5 py-0.5 rounded-md capitalize',
              CONDITION_STYLES[condition] || 'bg-gray-50 text-gray-600'
            )}>
              {condition}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2
                         leading-snug mb-2.5 min-h-[2.5rem]">
            {title}
          </h3>

          {/* Price */}
          <div className="flex items-baseline gap-1.5 mb-3">
            <span className="text-base font-semibold text-gray-900">
              ₹{price.toLocaleString('en-IN')}
            </span>
            {originalPrice && originalPrice > price && (
              <span className="text-[11px] text-gray-400 line-through">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Seller + time */}
          <div className="flex items-center justify-between pt-3
                          border-t border-gray-50">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-primary-100 overflow-hidden
                              flex items-center justify-center flex-shrink-0">
                {seller?.avatar ? (
                  <img src={seller.avatar} alt={seller.name}
                       className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary-600 text-[9px] font-medium">
                    {seller?.name?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-gray-500 truncate max-w-[72px]">
                {seller?.name}
              </span>
            </div>
            <span className="text-[11px] text-gray-400">{timeAgo(createdAt)}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;