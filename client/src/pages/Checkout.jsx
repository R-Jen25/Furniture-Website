import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Truck,
  Shield,
  CreditCard,
} from 'lucide-react';
import useCartStore from '@/store/cartStore';
import useOrderStore from '@/store/orderStore';
import api from '@/config/api';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { formatCurrency } from '@/utils/currency';

const Checkout = () => {
  const { cart, clearCart } = useCartStore();
  const { createOrder, isLoading } = useOrderStore();
  const navigate = useNavigate();

  const items = cart?.items || [];
  const cartSubtotal = cart?.subtotal || 0;
  const deliveryFee = 150;
  const vatAmount = Number((cartSubtotal * 0.13).toFixed(2));
  const orderTotal = cartSubtotal + deliveryFee + vatAmount;

  const getProductName = (item) => {
    return item.product?.name || item.name || 'Product';
  };

  const getProductPrice = (item) => {
    return item.product?.price ?? item.price ?? 0;
  };

  const getItemQuantity = (item) => {
    return item.quantity || 1;
  };

  const getItemTotal = (item) => {
    return getProductPrice(item) * getItemQuantity(item);
  };

  const [step, setStep] = useState(1);
  const [addressError, setAddressError] = useState('');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [savedAddressError, setSavedAddressError] = useState('');
  const [address, setAddress] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'Nepal',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  useEffect(() => {
    let active = true;
    api.get('/users/addresses')
      .then((response) => {
        if (active) setSavedAddresses(response.data.addresses || []);
      })
      .catch((requestError) => {
        if (active) {
          setSavedAddressError(requestError.response?.data?.message || 'Saved addresses could not be loaded');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const handleProceed = async () => {
    if (step === 1 && (!address.street || !address.city || !address.state || !address.zip || !address.country)) {
      setAddressError('Complete every shipping address field to continue.');
      return;
    }
    setAddressError('');

    if (step === 3) {
      try {
        const orderData = {
          shippingAddress: {
            label: address.label,
            line1: address.street,
            city: address.city,
            state: address.state,
            zip: address.zip,
            country: address.country,
          },
          paymentMethod,
        };

        const result = await createOrder(orderData);
        if (result.cartCleared) {
          useCartStore.getState().resetCart();
        } else {
          try {
            await clearCart();
          } catch {
            toast.error('Your order was placed, but the cart could not be cleared. Please review it before ordering again.');
          }
        }
        navigate('/orders');
      } catch (error) {
        toast.error(error.response?.data?.message || 'Could not place your order');
      }
    } else {
      setStep(step + 1);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-walnut-700 mb-4">Shipping Address</h3>
            {savedAddresses.length > 0 && (
              <div className="bg-walnut-50 rounded-lg p-4 mb-4">
                <p className="font-medium text-walnut-700 mb-2">Saved Addresses</p>
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((savedAddress) => (
                    <Button
                      key={savedAddress._id}
                      variant="outline"
                      onClick={() => setAddress({
                        label: savedAddress.label,
                        street: savedAddress.line1,
                        city: savedAddress.city,
                        state: savedAddress.state,
                        zip: savedAddress.zip,
                        country: savedAddress.country,
                      })}
                      className="text-sm"
                    >
                      {savedAddress.label}: {savedAddress.line1}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            {savedAddressError && (
              <p role="status" className="text-sm text-amber-700">{savedAddressError}; enter your address below.</p>
            )}
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Street Address"
                value={address.street}
                onChange={(e) => setAddress({ ...address, street: e.target.value })}
                className="w-full px-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="City"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="w-full px-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={address.state}
                  onChange={(e) => setAddress({ ...address, state: e.target.value })}
                  className="w-full px-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="ZIP Code"
                  value={address.zip}
                  onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                  className="w-full px-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
                />
                <input
                  type="text"
                  placeholder="Country"
                  value={address.country}
                  onChange={(e) => setAddress({ ...address, country: e.target.value })}
                  className="w-full px-4 py-2 border border-walnut-300 rounded-lg focus:ring-2 focus:ring-walnut-500"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-walnut-700 mb-4">Payment Method</h3>
            <div className="space-y-3">
              {[
                { id: 'cod', name: 'Cash on Delivery', icon: CreditCard },
              ].map((method) => (
                <label
                  key={method.id}
                  className="flex items-center p-4 border border-walnut-200 rounded-lg cursor-pointer hover:border-walnut-300"
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mr-3 w-4 h-4"
                  />
                  <method.icon className="w-5 h-5 mr-2 text-walnut-600" />
                  <span className="text-walnut-700">{method.name}</span>
                </label>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-walnut-700 mb-4">Order Summary</h3>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between mb-4">
                <span className="text-walnut-600">Quantity</span>
                <span className="font-medium">
                  {items.reduce((sum, item) => sum + getItemQuantity(item), 0)} items
                </span>
              </div>

              <div className="space-y-2">
                {items.map((item) => {
                  const productName = getProductName(item);
                  const itemId = item.product?._id || item._id;
                  return (
                    <div key={itemId} className="flex justify-between">
                      <span className="text-sm">{productName} × {getItemQuantity(item)}</span>
                      <span className="font-medium">{formatCurrency(getItemTotal(item))}</span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-walnut-200 pt-4 mt-4">
                <div className="flex justify-between">
                  <span className="text-walnut-600">Subtotal</span>
                  <span>{formatCurrency(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-walnut-600">Delivery</span>
                  <span>{formatCurrency(deliveryFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-walnut-600">VAT (13%)</span>
                  <span>{formatCurrency(vatAmount)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(orderTotal)}</span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-800 mb-2">Delivery Information</h4>
              <p className="text-green-700 text-sm">
                Flat delivery fee: {formatCurrency(deliveryFee)}. VAT: 13%.
              </p>
              <p className="text-green-700 text-sm">
                Estimated delivery: 5-7 business days
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-walnut-700">Checkout</h1>
            <p className="text-walnut-600 mt-1">
              Step {step} of 3
            </p>
          </div>
          <Link
            to="/cart"
            className="flex items-center text-walnut-600 hover:text-walnut-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Cart
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              {renderStep()}
              {addressError && step === 1 && (
                <p role="alert" className="mt-4 text-sm text-red-700">{addressError}</p>
              )}

              <div className="flex justify-between mt-6 pt-4 border-t border-walnut-100">
                <button
                  onClick={() => step > 1 && setStep(step - 1)}
                  disabled={step === 1}
                  className="px-6 py-2 border border-walnut-300 rounded-lg text-walnut-600 hover:bg-walnut-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <Button
                  onClick={handleProceed}
                  loading={isLoading}
                >
                  {step === 3 ? 'Place Order' : 'Continue'}
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Order Summary */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-lg shadow-sm p-6 space-y-4"
            >
              <h2 className="text-xl font-bold text-walnut-700 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-walnut-600">Subtotal</span>
                  <span className="font-medium">{formatCurrency(cartSubtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-walnut-600">Estimated delivery</span>
                  <span className="font-medium">{formatCurrency(deliveryFee)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-walnut-600">VAT (13%)</span>
                  <span className="font-medium">{formatCurrency(vatAmount)}</span>
                </div>

                <div className="border-t border-walnut-200 pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-walnut-700">{formatCurrency(orderTotal)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-walnut-600">
                  <Shield className="w-4 h-4" />
                  <span>Secure checkout</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-walnut-600">
                  <Truck className="w-4 h-4" />
                  <span>Flat Rs 150 delivery fee; 13% VAT added</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;