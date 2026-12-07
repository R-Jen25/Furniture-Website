const prisma = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

exports.validatePromoCode = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const promo = await prisma.promoCode.findUnique({ where: { code: code.toUpperCase() } });
  if (!promo || !promo.isActive ||
      (promo.expiresAt && promo.expiresAt <= new Date()) ||
      (promo.usageLimit && promo.usedCount >= promo.usageLimit)) {
    return res.status(404).json({ success: false, message: 'Promo code not found or expired' });
  }
  if (Number(promo.minOrder) > Number(subtotal)) {
    return res.status(400).json({
      success: false,
      message: `Minimum order amount for this promo is Rs ${promo.minOrder}`,
    });
  }
  const discount = Math.min(
    Number(subtotal),
    promo.discountType === 'percent'
      ? Number(subtotal) * Number(promo.value) / 100
      : Number(promo.value)
  );
  res.json({
    success: true,
    message: 'Promo code is valid',
    promo: { code: promo.code, discountType: promo.discountType, value: Number(promo.value), discount },
  });
});
