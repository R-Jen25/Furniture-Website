const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = require('./src/config/db');
const { connectDB } = require('./src/config/db');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');
const { protect } = require('./src/middleware/auth');

// Initialize Express app
const app = express();

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests from this IP, please try again later',
});
app.use(limiter);

app.get('/api/v1/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ success: true, database: 'connected', engine: 'postgresql' });
  } catch (error) {
    return res.status(503).json({
      success: false,
      database: 'disconnected',
      engine: 'postgresql',
      message: 'Database is unavailable',
    });
  }
});

// Routes
const authRoutes = require('./src/routes/authRoutes');
const productRoutes = require('./src/routes/productRoutes');
const cartRoutes = require('./src/routes/cartRoutes');
const wishlistRoutes = require('./src/routes/wishlistRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const userRoutes = require('./src/routes/userRoutes');
const reviewRoutes = require('./src/routes/reviewRoutes');
const promoRoutes = require('./src/routes/promoRoutes');
const contactRoutes = require('./src/routes/contactRoutes');
const newsletterRoutes = require('./src/routes/newsletterRoutes');
const adminRoutes = require('./src/routes/adminRoutes');

// Mount routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/cart', protect, cartRoutes);
app.use('/api/v1/wishlist', protect, wishlistRoutes);
app.use('/api/v1/orders', protect, orderRoutes);
app.use('/api/v1/users', protect, userRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/promo', promoRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/newsletter', newsletterRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api-docs', require('swagger-ui-express').serve, require('swagger-ui-express').setup(require('./src/config/openapi')));

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  return app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Server startup failed:', error);
    process.exitCode = 1;
  });
}

module.exports = app;
module.exports.startServer = startServer;