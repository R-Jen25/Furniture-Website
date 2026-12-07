import React from 'react';
import { motion } from 'framer-motion';

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  index = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="bg-white rounded-lg p-6 shadow-sm border border-cream-200"
    >
      <div className="inline-flex items-center justify-center w-12 h-12 bg-walnut-100 rounded-full mb-4">
        <Icon className="w-6 h-6 text-walnut-600" />
      </div>
      <h3 className="text-lg font-semibold text-walnut-700 mb-2">
        {title}
      </h3>
      <p className="text-walnut-600">
        {description}
      </p>
    </motion.div>
  );
};

export default FeatureCard;