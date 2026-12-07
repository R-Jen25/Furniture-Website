const prisma = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendEmail } = require('../utils/email');

/**
 * @desc    Subscribe to newsletter
 * @route   POST /api/v1/newsletter
 * @access  Public
 */
exports.subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;

  await prisma.newsletter.create({ data: { email: email.toLowerCase() } });

  // Send welcome email (in production)
  if (process.env.SMTP_HOST) {
    const welcomeMessage = `
      <h1>Welcome to Vijaya Furnishers!</h1>
      <p>Thank you for subscribing to our newsletter. You'll receive updates on our latest products, special offers, and design inspiration.</p>
      <p>Happy decorating!</p>
    `;

    try {
      await sendEmail(email, 'Welcome to Vijaya Furnishers', welcomeMessage);
    } catch (error) {
      console.error('Failed to send welcome email:', error.message);
    }
  }

  res.status(201).json({
    success: true,
    message: 'Successfully subscribed to our newsletter!',
  });
});