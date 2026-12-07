import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';
import useCartStore from '@/store/cartStore';
import useWishlistStore from '@/store/wishlistStore';
import { formatCurrency } from '@/utils/currency';

const StarRating = ({ rating = 0 }) => {
  const stars = [];
  const fullStars = Math.floor(rating);

  for (let i = 0; i < 5; i++) {
    stars.push(
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < fullStars ? 'fill-yellow-400' : 'text-walnut-300'
        }`}
      />
    );
  }

  return <div className="flex items-center gap-0.5">{stars}</div>;
};

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const addItem = useCartStore((state) => state.addItem);
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);
  const removeFromWishlist = useWishlistStore((state) => state.removeFromWishlist);
  const wishlist = useWishlistStore((state) => state.wishlist);
  const isSaved = wishlist.some((item) => item.product?._id === product._id);

  const handleAddToCart = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.slug}` } });
      return;
    }

    try {
      await addItem({ productId: product._id });
      toast.success('Added to your cart');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add this item to your cart');
    }
  };

  const handleWishlist = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${product.slug}` } });
      return;
    }

    try {
      if (isSaved) {
        await removeFromWishlist(product._id);
        toast.success('Removed from your wishlist');
      } else {
        await addToWishlist(product._id);
        toast.success('Saved to your wishlist');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update your wishlist');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="product-card group"
    >
      <div className="relative overflow-hidden rounded-t-2xl bg-cream-100">
        <Link to={`/products/${product.slug}`} className="block">
          <div className="relative aspect-[4/3] overflow-hidden">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-serif text-xl text-walnut-500">
              Vijaya Furnishers
            </div>
          )}
          {product.isFeatured && (
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-walnut-800">
              Curated
            </span>
          )}
          </div>
        </Link>
        <button
          type="button"
          aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={handleWishlist}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-walnut-700 shadow-sm transition hover:bg-white hover:text-red-600"
        >
          <Heart className={`h-5 w-5 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      <div className="p-5">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-walnut-500">
          {product.category}
        </p>
        <Link to={`/products/${product.slug}`}>
          <h3 className="mb-3 min-h-12 font-serif text-lg leading-snug text-walnut-900 transition-colors hover:text-orange-700">
            {product.name}
          </h3>
        </Link>

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StarRating rating={product.rating || 4.5} />
            <span className="text-xs text-stone-500">{Number(product.rating || 0).toFixed(1)}</span>
          </div>
          <span className="text-lg font-semibold text-walnut-900">
            {formatCurrency(product.price)}
          </span>
        </div>

        {product.oldPrice > product.price && (
          <div className="mb-4 flex items-center gap-2 text-xs">
            <span className="text-stone-400 line-through">{formatCurrency(product.oldPrice)}</span>
            <span className="font-semibold text-orange-700">
              Save {formatCurrency(product.oldPrice - product.price)}
            </span>
          </div>
        )}

        <button type="button" onClick={handleAddToCart} className="button-secondary w-full">
          <ShoppingCart className="h-4 w-4" />
          Add to cart
        </button>
        </div>
    </motion.div>
  );
};

export default ProductCard;