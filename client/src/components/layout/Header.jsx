import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Menu,
  X,
  ShoppingBag,
  Heart,
  User,
  Search,
} from 'lucide-react';
import useAuthStore from '@/store/authStore';
import useCartStore from '@/store/cartStore';
import useWishlistStore from '@/store/wishlistStore';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuthStore();
  const { cart } = useCartStore();
  const { wishlist } = useWishlistStore();

  const cartItemsCount = cart?.totalItems || cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const wishlistCount = wishlist?.length || 0;

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: 'Cart', href: '/cart' },
    { name: 'Wishlist', href: '/wishlist' },
    ...(user?.role === 'admin' ? [{ name: 'Admin', href: '/admin' }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-cream-200 bg-white/95 backdrop-blur-md">
      <div className="bg-walnut-900 px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-cream-100 sm:text-xs">
        Thoughtful design for the way you live
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-[76px] items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-walnut-800">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-2xl font-semibold tracking-tight text-walnut-900">
              Vijaya <span className="font-sans text-xs font-medium uppercase tracking-[0.18em] text-orange-700">Furnishers</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                    `py-2 text-sm transition-colors duration-200 ${
                    isActive
                        ? 'border-b border-walnut-800 font-semibold text-walnut-900'
                        : 'text-stone-600 hover:text-walnut-900'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Search Button */}
            <Link
              to="/products"
              className="rounded-full p-2 text-walnut-700 transition-colors hover:bg-cream-100"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </Link>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative rounded-full p-2 text-walnut-700 transition-colors hover:bg-cream-100"
              aria-label="View wishlist"
            >
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-xs text-white">
                  {wishlistCount}
                </span>
              )}
              <Heart className="w-5 h-5" />
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative rounded-full p-2 text-walnut-700 transition-colors hover:bg-cream-100"
              aria-label="View cart"
            >
              {cartItemsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-xs text-white">
                  {cartItemsCount}
                </span>
              )}
              <ShoppingBag className="w-5 h-5" />
            </Link>

            {/* User Menu */}
            {user ? (
              <Link
                to="/profile"
                className="rounded-full p-2 text-walnut-700 transition-colors hover:bg-cream-100"
                aria-label={`View ${user.name}'s account`}
              >
                  <User className="w-5 h-5" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="rounded-full p-2 text-walnut-700 transition-colors hover:bg-cream-100"
                aria-label="Login"
              >
                <User className="w-5 h-5" />
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              className="rounded-full p-2 text-walnut-700 transition-colors hover:bg-cream-100 md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-cream-200 bg-white/95 backdrop-blur-sm md:hidden">
          <nav className="px-4 py-2 space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md text-base font-medium ${
                    isActive
                      ? 'text-walnut-600 bg-cream-100'
                      : 'text-walnut-500 hover:text-walnut-600 hover:bg-cream-100'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;