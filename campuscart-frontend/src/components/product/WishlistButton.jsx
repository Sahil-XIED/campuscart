// campuscart-frontend/src/components/product/WishlistButton.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth }     from '../../context/AuthContext';

/**
 * Reusable heart button — drop it into any ProductCard or ProductDetail.
 *
 * Props:
 *   productId  — the product's MongoDB _id
 *   size       — 'sm' | 'md' | 'lg' (controls icon size)
 *   className  — extra Tailwind classes for positioning
 */
const WishlistButton = ({ productId, size = 'md', className = '' }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { user }    = useAuth();
  const navigate    = useNavigate();
  const [loading, setLoading] = useState(false);

  const wishlisted = isWishlisted(productId);

  const sizeMap = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const iconSize = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const handleClick = async (e) => {
    // Stop the click from bubbling to the parent Link (ProductCard)
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate('/login');
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      await toggleWishlist(productId);
    } catch (err) {
      console.error('Wishlist toggle failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      className={`
        ${sizeMap[size]} rounded-full flex items-center justify-center
        transition-all duration-200 border
        ${wishlisted
          ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100'
          : 'bg-white border-gray-200 text-gray-400 hover:text-red-400 hover:border-red-200'
        }
        ${loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      <svg
        className={`${iconSize[size]} transition-transform duration-200 ${loading ? 'scale-90' : ''}`}
        fill={wishlisted ? 'currentColor' : 'none'}
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5
             4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </button>
  );
};

export default WishlistButton;