const prisma = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');
const { sendEmail } = require('../utils/email');

/**
 * @desc    Submit contact message
 * @route   POST /api/v1/contact
 * @access  Public
 */
exports.submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Save to database
  await prisma.contactMessage.create({
    name,
    email,
    subject,
    message,
  });

  // Send email to admin (in production)
  if (process.env.SMTP_HOST) {
    const adminMessage = `
      <h1>New Contact Message</h1>
      <p><strong>From:</strong> ${name} (${email})</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `;

    try {
      await sendEmail(process.env.ADMIN_EMAIL, `Contact: ${subject}`, adminMessage);
    } catch (error) {
      console.error('Failed to send admin email:', error.message);
    }
  }

  // Log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log('New Contact Message:', { name, email, subject, message });
  }

  res.status(201).json({
    success: true,
    message: 'Thank you for your message. We will get back to you shortly.',
  });
});