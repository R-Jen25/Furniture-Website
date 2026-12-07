// Wrapper for async functions to catch errors
exports.asyncHandler = (fn) => (req, res, next) => {
  return Promise.resolve(fn(req, res, next)).catch(next);
};

// Centralized error handler
exports.errorHandler = (err, req, res, _next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error(err);

  if (err.code === 'P2002' || err.code === '23505') {
    error = { message: 'A record with that value already exists', statusCode: 409 };
  } else if (err.code === 'P2003' || err.code === '23503') {
    error = { message: 'This record is still in use', statusCode: 409 };
  } else if (err.code === 'P2025') {
    error = { message: 'Resource not found', statusCode: 404 };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
  });
};

// 404 handler
exports.notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};