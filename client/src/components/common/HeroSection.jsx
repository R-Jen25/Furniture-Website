import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const HeroSection = ({
  title = "Transform Your Space",
  subtitle = "Premium furniture for modern living",
  ctaText = "Shop Now",
  ctaLink = "/products",
  backgroundImage = "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=2000",
}) => {
  return (
    <section className="relative isolate min-h-[540px] overflow-hidden bg-walnut-900 md:min-h-[660px]">
      <img
        src={backgroundImage}
        alt="Warm, naturally styled contemporary living room"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-stone-950/85 via-stone-950/55 to-stone-950/10" />
      <div className="relative z-10 mx-auto flex min-h-[540px] max-w-7xl items-center px-6 py-20 sm:px-10 md:min-h-[660px] lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-2xl"
        >
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-cream-200">
            Made for living well
          </p>
          <h1 className="mb-6 font-serif text-5xl font-medium leading-[1.05] text-white sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <p className="mb-9 max-w-lg text-base leading-7 text-white/85 sm:text-lg">
            {subtitle}
          </p>
          <Link
            to={ctaLink}
            className="inline-flex items-center gap-3 rounded-full bg-cream-50 px-7 py-4 text-sm font-semibold text-walnut-900 shadow-lg transition hover:bg-white"
          >
            {ctaText}
            <span aria-hidden="true">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;