import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield,
  Truck,
  Star,
  ArrowRight,
} from 'lucide-react';
import useProductStore from '@/store/productStore';
import ProductCard from '@/components/common/ProductCard';
import CategoryGrid from '@/components/common/CategoryGrid';
import HeroSection from '@/components/common/HeroSection';
import FeatureCard from '@/components/common/FeatureCard';
import StarRating from '@/components/common/StarRating';
import LoadingSpinner from '@/components/common/LoadingSpinner';

const Home = () => {
  const { products, fetchFeaturedProducts, isLoading } = useProductStore();

  useEffect(() => {
    fetchFeaturedProducts();
  }, [fetchFeaturedProducts]);

  const features = [
    {
      icon: Shield,
      title: 'Quality Guarantee',
      description: 'Premium materials and craftsmanship in every piece.',
    },
    {
      icon: Truck,
      title: 'Local Delivery',
      description: 'Flat Rs 150 delivery fee. 13% VAT is calculated at checkout.',
    },
    {
      icon: Star,
      title: 'Customer Rating',
      description: 'Rated 4.8/5 stars by satisfied customers.',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection
        title="A home that feels like you."
        subtitle="Thoughtfully crafted furniture, honest materials, and timeless pieces made to bring people together."
        ctaText="Shop the collection"
        ctaLink="/products"
        backgroundImage="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=2000"
      />

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-walnut-700 mb-4">
              Why Choose Us
            </h2>
            <p className="text-lg text-walnut-600 max-w-2xl mx-auto">
              We are committed to delivering exceptional furniture with outstanding
              value and service.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                index={index}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16 bg-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-walnut-700 mb-4">
              Browse Categories
            </h2>
            <p className="text-lg text-walnut-600 max-w-2xl mx-auto">
              Explore our carefully curated collection of premium furniture.
            </p>
          </motion.div>

          <CategoryGrid />
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-walnut-700 mb-4">
              Featured Products
            </h2>
            <p className="text-lg text-walnut-600 max-w-2xl mx-auto">
              Our top-rated products handpicked for quality and comfort.
            </p>
          </motion.div>

          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {products.map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </motion.div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-walnut-600 hover:bg-walnut-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-walnut-700 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-lg text-walnut-600 max-w-2xl mx-auto">
              Don&apos;t just take our word for it - hear from our satisfied customers.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((item, index) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="bg-white rounded-lg p-6 shadow-sm"
              >
                <div className="flex items-center mb-4">
                  <StarRating rating={4.5 + (index * 0.3)} />
                </div>
                <p className="text-walnut-600 mb-4">
                  Absolutely love my new furniture! The quality is exceptional and
                  it was delivered right on time. Highly recommend Vijaya Furnishers!
                </p>
                <div className="text-walnut-500 font-medium">
                  - Rajesh K., Mumbai
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;