const crypto = require('crypto');
const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const { asyncHandler } = require('../middleware/errorHandler');

const orderIncludes = { items: true };

exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: orderIncludes,
  });
  res.json({ success: true, orders: apiRecord(orders) });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await prisma.order.findFirst({
    where: { id: req.params.id, userId: req.user.id },
    include: orderIncludes,
  });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  res.json({ success: true, order: apiRecord(order) });
});

exports.createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, promoCode } = req.body;
  const { order, cartCleared } = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId: req.user.id },
      include: { items: { include: { product: true } } },
    });
    if (!cart?.items.length) {
      const error = new Error('Your cart is empty');
      error.statusCode = 400;
      throw error;
    }

    const quantities = new Map();
    for (const item of cart.items) {
      if (!item.product?.isActive) {
        const error = new Error('A product in your cart is no longer available');
        error.statusCode = 404;
        throw error;
      }
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
    }

    let subtotal = cart.items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    let discount = 0;
    let promo = null;
    if (promoCode) {
      promo = await tx.promoCode.findUnique({ where: { code: promoCode.toUpperCase() } });
      if (!promo || !promo.isActive ||
          (promo.expiresAt && promo.expiresAt <= new Date()) ||
          (promo.usageLimit && promo.usedCount >= promo.usageLimit)) {
        const error = new Error('Promo code is invalid, expired, or has reached its usage limit');
        error.statusCode = 400;
        throw error;
      }
      if (subtotal < Number(promo.minOrder)) {
        const error = new Error(`Minimum order amount for this promo is Rs ${promo.minOrder}`);
        error.statusCode = 400;
        throw error;
      }
      discount = Math.min(subtotal, promo.discountType === 'percent'
        ? subtotal * Number(promo.value) / 100
        : Number(promo.value));
    }

    for (const [productId, quantity] of quantities) {
      const updated = await tx.product.updateMany({
        where: { id: productId, isActive: true, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (!updated.count) {
        const item = cart.items.find((entry) => entry.productId === productId);
        const error = new Error(`Insufficient stock for ${item.product.name}`);
        error.statusCode = 400;
        throw error;
      }
    }

    if (promo) {
      const updated = await tx.promoCode.updateMany({
        where: {
          id: promo.id,
          isActive: true,
          ...(promo.expiresAt && { expiresAt: { gt: new Date() } }),
          ...(promo.usageLimit && { usedCount: { lt: promo.usageLimit } }),
        },
        data: { usedCount: { increment: 1 } },
      });
      if (!updated.count) {
        const error = new Error('Promo code has reached its usage limit or expired');
        error.statusCode = 400;
        throw error;
      }
    }

    const shipping = 150;
    const tax = Number(((subtotal - discount) * 0.13).toFixed(2));
    const total = Number((subtotal - discount + shipping + tax).toFixed(2));
    subtotal = Number(subtotal.toFixed(2));
    const createdOrder = await tx.order.create({
      data: {
        userId: req.user.id,
        orderNumber: `VF-${new Date().getFullYear()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        shippingAddress,
        paymentMethod,
        subtotal,
        shipping,
        tax,
        discount: Number(discount.toFixed(2)),
        promoCode: promo?.code,
        total,
        statusHistory: [{ status: 'pending', timestamp: new Date().toISOString(), note: 'Order placed' }],
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            name: item.product.name,
            image: item.product.images[0] || '',
            price: item.product.price,
            color: item.color,
            quantity: item.quantity,
          })),
        },
      },
      include: orderIncludes,
    });
    const deleted = await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return { order: createdOrder, cartCleared: deleted.count === cart.items.length };
  });

  res.status(201).json({
    success: true,
    order: apiRecord(order),
    cartCleared,
    message: 'Order placed successfully. Payment is due on delivery.',
  });
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { items: true },
    });
    if (!order) {
      const error = new Error('Order not found');
      error.statusCode = 404;
      throw error;
    }
    if (!['pending', 'processing'].includes(order.status)) {
      const error = new Error('Order cannot be cancelled at this stage');
      error.statusCode = 400;
      throw error;
    }
    const cancelled = await tx.order.updateMany({
      where: { id: order.id, status: { in: ['pending', 'processing'] } },
      data: {
        status: 'cancelled',
        statusHistory: [
          ...(Array.isArray(order.statusHistory) ? order.statusHistory : []),
          { status: 'cancelled', timestamp: new Date().toISOString(), note: 'Order cancelled by customer' },
        ],
      },
    });
    if (!cancelled.count) {
      const error = new Error('Order status changed; reload and try again');
      error.statusCode = 409;
      throw error;
    }
    for (const item of order.items) {
      if (item.productId) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
  });
  res.json({ success: true, message: 'Order cancelled successfully' });
});
