import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ShoppingCart,
  Heart,
  Share2,
  ArrowLeft,
  Plus,
  Minus,
} from 'lucide-react';
import useProductStore from '@/store/productStore';
import useCartStore from '@/store/cartStore';
import useWishlistStore from '@/store/wishlistStore';
import useAuthStore from '@/store/authStore';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import StarRating from '@/components/common/StarRating';
import Button from '@/components/common/Button';
import ProductCard from '@/components/common/ProductCard';
import { formatCurrency } from '@/utils/currency';

const ProductDetail = () => {
  const { slug } = useParams();
  const { product, relatedProducts, fetchProduct, fetchRelatedProducts, isLoading, error } = useProductStore();
  const { addItem } = useCartStore();
  const { addToWishlist, removeFromWishlist, checkWishlistItem } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [quantity, setQuantity] = useState(1);
  const [wishlistState, setWishlistState] = useState({ productId: null, isInWishlist: false });
  const isInWishlist = Boolean(
    isAuthenticated &&
    product?._id === wishlistState.productId &&
    wishlistState.isInWishlist
  );

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Product link copied');
    } catch {
      toast.error('Could not copy the product link');
    }
  };

  useEffect(() => {
    if (slug) {
      fetchProduct(slug)
        .then((loadedProduct) => {
          if (loadedProduct) {
            return fetchRelatedProducts(loadedProduct._id)
              .catch((requestError) => {
                toast.error(requestError.response?.data?.message || 'Could not load related products');
              });
          }
          return undefined;
        })
        .catch((requestError) => {
          toast.error(requestError.response?.data?.message || 'Could not load product details');
        });
    }
  }, [slug, fetchProduct, fetchRelatedProducts]);

  useEffect(() => {
    if (!isAuthenticated || !product?._id) return undefined;
    let active = true;
    checkWishlistItem(product._id)
      .then((result) => {
        if (active) {
          setWishlistState({ productId: product._id, isInWishlist: result });
        }
      })
      .catch((requestError) => {
        if (active) {
          toast.error(requestError.response?.data?.message || 'Could not check your wishlist');
        }
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, product?._id, checkWishlistItem]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (product && product.stock >= quantity) {
      try {
        await addItem({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.images?.[0],
        });
        toast.success('Added to your cart');
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not add this item to your cart');
      }
    }
  };

  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (product) {
      if (isInWishlist) {
        removeFromWishlist(product._id)
          .then(() => setWishlistState({ productId: product._id, isInWishlist: false }))
          .catch((error) => toast.error(error.response?.data?.message || 'Could not update your wishlist'));
      } else {
        addToWishlist(product._id)
          .then(() => setWishlistState({ productId: product._id, isInWishlist: true }))
          .catch((error) => toast.error(error.response?.data?.message || 'Could not update your wishlist'));
      }
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-serif text-3xl text-walnut-900">We couldn’t find that piece.</h1>
        <p className="mt-3 text-stone-600">{error || 'This product may have been removed from the collection.'}</p>
        <Link to="/products" className="mt-7 inline-flex rounded-full bg-walnut-900 px-6 py-3 text-sm font-semibold text-white">
          Browse the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <Link
            to="/products"
            className="flex items-center text-walnut-600 hover:text-walnut-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Products
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-4"
          >
            <div className="aspect-square overflow-hidden rounded-2xl bg-cream-100 shadow-sm">
              {product.images?.[0] ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-serif text-2xl text-walnut-500">
                  Vijaya Furnishers
                </div>
              )}
            </div>

            <div className="grid grid-cols-4 gap-4">
              {product.images?.map((image, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  className="aspect-square bg-white rounded-lg shadow-sm overflow-hidden cursor-pointer"
                >
                  <img
                    src={image}
                    alt={`${product.name} - View ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div>
              <Link
                to={`/products?category=${encodeURIComponent(product.category || '')}`}
                className="text-sm text-walnut-500 hover:text-walnut-600 transition-colors"
              >
                {product.category}
              </Link>
              <h1 className="text-3xl font-bold text-walnut-700 mt-2">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <StarRating rating={product.rating} />
              <span className="text-sm text-walnut-600">
                ({product.reviewCount || 0} reviews)
              </span>
            </div>

            <div className="space-y-4">
              <div className="text-3xl font-bold text-walnut-700">
                {formatCurrency(product.price)}
              </div>

              <p className="text-walnut-600 leading-relaxed">
                {product.description}
              </p>

              {product.material && (
                <p className="text-sm text-walnut-500">
                  <span className="font-medium">Material:</span> {product.material}
                </p>
              )}

              {product.dimensions && (
                <p className="text-sm text-walnut-500">
                <span className="font-medium">Dimensions:</span>{' '}
                {[product.dimensions.length, product.dimensions.width, product.dimensions.height]
                  .filter(Boolean)
                  .join(' × ')} {product.dimensions.unit || 'cm'}
                </p>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-walnut-600">Quantity:</span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="px-3 py-1 text-lg font-medium">{quantity}</span>
                  <Button
                    variant="outline"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="p-1"
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Button
                onClick={handleAddToCart}
                className="flex-1 sm:flex-none"
                disabled={product.stock < 1}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>

              <Button
                variant="outline"
                onClick={handleWishlistToggle}
                className="flex-1 sm:flex-none"
              >
                <Heart
                  className={`w-5 h-5 mr-2 ${
                    isInWishlist ? 'fill-red-500 text-red-500' : ''
                  }`}
                />
                {isInWishlist ? 'Remove' : 'Add'} to Wishlist
              </Button>

              <Button
                variant="outline"
                onClick={handleShare}
                className="hidden sm:flex"
              >
                <Share2 className="w-5 h-5 mr-2" />
                Share
              </Button>
            </div>

            {/* Stock Status */}
            <div className={`${product.stock > 0 ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'} rounded-lg border p-3`}>
              <p className="text-sm">
                {product.stock > 0 ? `${product.stock} in stock - Ready to ship` : 'Currently out of stock'}
              </p>
            </div>
          </motion.div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-7 font-serif text-3xl text-walnut-900">You may also like</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct._id} product={relatedProduct} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;