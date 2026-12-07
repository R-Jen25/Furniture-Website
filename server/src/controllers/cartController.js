const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const { asyncHandler } = require('../middleware/errorHandler');

const getCartRecord = async (userId, client = prisma) => {
  const cart = await client.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  });
  const items = (cart?.items || []).filter((item) => item.product?.isActive);
  return {
    ...(cart || { items: [] }),
    items,
    subtotal: items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0),
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  };
};

const getOrCreateCart = async (userId, tx = prisma) => tx.cart.upsert({
  where: { userId },
  create: { userId },
  update: {},
});

exports.getCart = asyncHandler(async (req, res) => {
  res.json({ success: true, cart: apiRecord(await getCartRecord(req.user.id)) });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity, color } = req.body;
  const cart = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findFirst({ where: { id: productId, isActive: true } });
    if (!product) {
      const error = new Error('Product not found or not available');
      error.statusCode = 404;
      throw error;
    }
    const userCart = await getOrCreateCart(req.user.id, tx);
    const existing = await tx.cartItem.findFirst({
      where: { cartId: userCart.id, productId, color: color || null },
    });
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > product.stock) {
      const error = new Error(`Only ${product.stock} items available in stock`);
      error.statusCode = 400;
      throw error;
    }
    if (existing) {
      await tx.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQuantity, price: product.price } });
    } else {
      await tx.cartItem.create({
        data: { cartId: userCart.id, productId, quantity, color: color || null, price: product.price },
      });
    }
    return getCartRecord(req.user.id, tx);
  });
  res.status(201).json({ success: true, cart: apiRecord(cart) });
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const existing = await prisma.cartItem.findFirst({
    where: { id: req.params.itemId, cart: { userId: req.user.id } },
    include: { product: true },
  });
  if (!existing) return res.status(404).json({ success: false, message: 'Item not found in cart' });
  if (!existing.product.isActive) return res.status(404).json({ success: false, message: 'Product is not available' });
  if (req.body.quantity > existing.product.stock) {
    return res.status(400).json({ success: false, message: `Only ${existing.product.stock} items available in stock` });
  }
  await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: req.body.quantity } });
  res.json({ success: true, cart: apiRecord(await getCartRecord(req.user.id)) });
});

exports.removeFromCart = asyncHandler(async (req, res) => {
  const result = await prisma.cartItem.deleteMany({
    where: { id: req.params.itemId, cart: { userId: req.user.id } },
  });
  if (!result.count) return res.status(404).json({ success: false, message: 'Item not found in cart' });
  res.json({ success: true, cart: apiRecord(await getCartRecord(req.user.id)) });
});

exports.clearCart = asyncHandler(async (req, res) => {
  await prisma.cartItem.deleteMany({ where: { cart: { userId: req.user.id } } });
  res.json({ success: true, message: 'Cart cleared successfully' });
});

exports.mergeCart = asyncHandler(async (req, res) => {
  const cart = await prisma.$transaction(async (tx) => {
    const userCart = await getOrCreateCart(req.user.id, tx);
    for (const item of req.body.items) {
      const product = await tx.product.findFirst({ where: { id: item.productId, isActive: true } });
      if (!product || product.stock < 1) continue;
      const existing = await tx.cartItem.findFirst({
        where: { cartId: userCart.id, productId: product.id, color: item.color || null },
      });
      const quantity = Math.min((existing?.quantity || 0) + item.quantity, product.stock);
      if (existing) {
        await tx.cartItem.update({ where: { id: existing.id }, data: { quantity } });
      } else {
        await tx.cartItem.create({
          data: { cartId: userCart.id, productId: product.id, quantity, color: item.color || null, price: product.price },
        });
      }
    }
    return getCartRecord(req.user.id, tx);
  });
  res.json({ success: true, cart: apiRecord(cart) });
});
