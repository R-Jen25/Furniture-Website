import React from 'react';
import { clsx } from 'clsx';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  loading,
  onClick,
  type = 'button',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors';

  const variants = {
    primary:
      'bg-walnut-600 text-white hover:bg-walnut-700 focus:ring-2 focus:ring-walnut-500 focus:ring-offset-2',
    secondary:
      'bg-orange-500 text-white hover:bg-orange-600 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2',
    outline:
      'border border-walnut-600 text-walnut-600 hover:bg-walnut-50 focus:ring-2 focus:ring-walnut-500 focus:ring-offset-2',
    ghost:
      'text-walnut-600 hover:bg-walnut-100 focus:ring-2 focus:ring-walnut-500 focus:ring-offset-2',
    danger:
      'bg-red-500 text-white hover:bg-red-600 focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={clsx(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        children
      )}
    </button>
  );
};

export default Button;