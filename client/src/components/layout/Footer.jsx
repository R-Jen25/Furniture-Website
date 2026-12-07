import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '@/config/api';
import {
  Facebook,
  Instagram,
  Twitter,
  Share2,
  ArrowRight,
} from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNewsletterSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await api.post('/newsletter', { email });
      toast.success(response.data.message || 'Thanks for subscribing');
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not subscribe right now');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="bg-walnut-500 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & About */}
          <div>
            <h3 className="text-2xl font-bold mb-4 flex items-center">
              <span className="bg-orange-500 px-2 py-1 rounded">Vijaya</span>
              <span className="ml-2">Furnishers</span>
            </h3>
            <p className="text-walnut-200 text-sm mb-4">
              Premium furniture solutions for modern homes. Quality, comfort, and style
              combined with competitive pricing.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Share"
              >
                <Share2 className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Products</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/products"
                  className="text-walnut-200 hover:text-white transition-colors"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Sofas"
                  className="text-walnut-200 hover:text-white transition-colors"
                >
                  Sofas
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Beds"
                  className="text-walnut-200 hover:text-white transition-colors"
                >
                  Beds
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Dining"
                  className="text-walnut-200 hover:text-white transition-colors"
                >
                  Dining
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/profile"
                  className="text-walnut-200 hover:text-white transition-colors"
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  to="/orders"
                  className="text-walnut-200 hover:text-white transition-colors"
                >
                  Order History
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Newsletter</h4>
            <p className="text-walnut-200 text-sm mb-4">
              Subscribe for updates on new products and special offers.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col gap-2">
              <input
                type="email"
                required
                placeholder="Your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="px-4 py-2 rounded-lg text-walnut-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center"
              >
                {isSubmitting ? 'Subscribing…' : 'Subscribe'}
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-walnut-700 mt-8 pt-8 text-center text-walnut-300">
          <p>&copy; {new Date().getFullYear()} Vijaya Furnishers. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;