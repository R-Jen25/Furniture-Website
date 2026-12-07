const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getStats = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const completed = { in: ['shipped', 'delivered'] };
  const [revenue, ordersCount, usersCount, productsCount, lowStockProducts, recentOrders, bestSellers] =
    await Promise.all([
      prisma.order.aggregate({ where: { status: completed }, _sum: { total: true } }),
      prisma.order.count(),
      prisma.user.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.product.findMany({
        where: { stock: { lt: 10 }, isActive: true },
        select: { id: true, name: true, stock: true, category: true },
        take: 10,
        orderBy: { stock: 'asc' },
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: thirtyDaysAgo }, status: completed },
        select: { total: true, createdAt: true },
      }),
      prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

  const salesMap = new Map();
  recentOrders.forEach((order) => {
    const day = order.createdAt.toISOString().slice(0, 10);
    const current = salesMap.get(day) || { _id: day, total: 0, count: 0 };
    current.total += Number(order.total);
    current.count += 1;
    salesMap.set(day, current);
  });
  const topProducts = await Promise.all(bestSellers.filter((item) => item.productId).map(async (item) => {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
      select: { name: true },
    });
    return {
      productId: item.productId,
      name: product?.name || 'Unknown',
      quantity: item._sum.quantity || 0,
    };
  }));
  res.json({
    success: true,
    stats: {
      totalRevenue: Number(revenue._sum.total || 0),
      ordersCount,
      usersCount,
      productsCount,
      lowStockProducts: apiRecord(lowStockProducts),
      salesByDay: [...salesMap.values()].sort((a, b) => a._id.localeCompare(b._id)),
      topProducts,
    },
  });
});

exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: req.query.status ? { status: req.query.status } : {},
    orderBy: { createdAt: 'desc' },
    include: {
      items: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });
  res.json({ success: true, orders: apiRecord(orders) });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: req.body.status,
      ...(req.body.status === 'delivered' && { paymentStatus: 'paid' }),
      statusHistory: [...history, {
        status: req.body.status,
        timestamp: new Date().toISOString(),
        note: req.body.note || null,
      }],
    },
    include: { items: true, user: { select: { id: true, name: true, email: true } } },
  });
  res.json({ success: true, order: apiRecord(updated) });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, phone: true, role: true, avatar: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, users: apiRecord(users) });
});

exports.updateUserRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (id === req.user.id && role !== 'admin') {
    const adminCount = await prisma.user.count({ where: { role: 'admin' } });
    if (adminCount <= 1) {
      return res.status(400).json({ success: false, message: 'The last administrator cannot be demoted' });
    }
  }
  const user = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, name: true, email: true, phone: true, role: true, avatar: true },
  });
  res.json({ success: true, user: apiRecord(user) });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user.id) {
    return res.status(400).json({ success: false, message: 'You cannot delete your own administrator account' });
  }
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  if (user.role === 'admin' && await prisma.user.count({ where: { role: 'admin' } }) <= 1) {
    return res.status(400).json({ success: false, message: 'The last administrator cannot be deleted' });
  }
  if (await prisma.order.count({ where: { userId: id } })) {
    return res.status(409).json({ success: false, message: 'This user has order history and cannot be deleted' });
  }
  await prisma.user.delete({ where: { id } });
  res.json({ success: true, message: 'User deleted successfully' });
});

exports.getMessages = asyncHandler(async (req, res) => {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, messages: apiRecord(messages) });
});

exports.updateMessage = asyncHandler(async (req, res) => {
  const message = await prisma.contactMessage.update({
    where: { id: req.params.id },
    data: { status: req.body.status },
  });
  res.json({ success: true, message: apiRecord(message) });
});

exports.getPromoCodes = asyncHandler(async (req, res) => {
  const promoCodes = await prisma.promoCode.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, promoCodes: apiRecord(promoCodes) });
});

exports.createPromoCode = asyncHandler(async (req, res) => {
  const { code, discountType, value, minOrder, expiresAt, usageLimit } = req.body;
  const promoCode = await prisma.promoCode.create({
    data: {
      code: code.toUpperCase(),
      discountType,
      value: Number(value),
      minOrder: Number(minOrder) || 0,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      usageLimit: usageLimit ? Number(usageLimit) : null,
    },
  });
  res.status(201).json({ success: true, promoCode: apiRecord(promoCode) });
});

exports.updatePromoCode = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  for (const field of ['value', 'minOrder']) {
    if (data[field] !== undefined) data[field] = Number(data[field]);
  }
  if (data.usageLimit !== undefined) data.usageLimit = data.usageLimit === null ? null : Number(data.usageLimit);
  if (data.code) data.code = data.code.toUpperCase();
  if (data.expiresAt !== undefined) data.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;
  const promoCode = await prisma.promoCode.update({
    where: { id: req.params.id },
    data,
  });
  res.json({ success: true, promoCode: apiRecord(promoCode) });
});

exports.deletePromoCode = asyncHandler(async (req, res) => {
  await prisma.promoCode.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Promo code deleted successfully' });
});
