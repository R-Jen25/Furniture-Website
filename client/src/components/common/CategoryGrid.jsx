import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const categories = [
  {
    name: 'Sofas',
    image: 'https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?w=800',
    slug: 'Sofas',
  },
  {
    name: 'Beds',
    image: 'https://images.unsplash.com/photo-1582582969543-6d82195a5336?w=800',
    slug: 'Beds',
  },
  {
    name: 'Dining',
    image: 'https://images.unsplash.com/photo-1560184897-2c7c955dcd3c?w=800',
    slug: 'Dining',
  },
  {
    name: 'Chairs',
    image: 'https://images.unsplash.com/photo-1498025866220-6fd4c0f4691e?w=800',
    slug: 'Chairs',
  },
  {
    name: 'Storage',
    image: 'https://images.unsplash.com/photo-1562254208-ec9cc90a2f3a?w=800',
    slug: 'Storage',
  },
  {
    name: 'Decor',
    image: 'https://images.unsplash.com/photo-1576765598769-8c9e6a7a8e33?w=800',
    slug: 'Decor',
  },
];

const CategoryGrid = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {categories.map((category, index) => (
        <motion.div
          key={category.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
        >
          <Link
            to={`/products?category=${category.slug}`}
            className="group block rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="relative h-48">
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <h3 className="text-white text-xl font-bold">{category.name}</h3>
                <p className="text-walnut-200 text-sm mt-1">
                  Shop {category.name} collection
                </p>
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
};

export default CategoryGrid;