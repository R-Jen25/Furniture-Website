const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const { asyncHandler } = require('../middleware/errorHandler');

const wishlistWithProducts = (userId, client = prisma) => client.wishlist.findUnique({
  where: { userId },
  include: { items: { include: { product: true } } },
});

const visibleItems = (wishlist) => (wishlist?.items || [])
  .filter((item) => item.product?.isActive)
  .map((item) => ({ ...item, product: item.product }));

exports.getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistWithProducts(req.user.id);
  res.json({ success: true, items: apiRecord(visibleItems(wishlist)) });
});

exports.addToWishlist = asyncHandler(async (req, res) => {
  const productId = req.params.productId;
  const product = await prisma.product.findFirst({ where: { id: productId, isActive: true } });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found or unavailable' });
  const wishlist = await prisma.wishlist.upsert({
    where: { userId: req.user.id },
    create: { userId: req.user.id },
    update: {},
  });
  const existing = await prisma.wishlistItem.findFirst({
    where: { wishlistId: wishlist.id, productId },
  });
  if (existing) return res.status(400).json({ success: false, message: 'Product already in wishlist' });
  await prisma.wishlistItem.create({ data: { wishlistId: wishlist.id, productId } });
  res.status(201).json({
    success: true,
    message: 'Product added to wishlist',
    items: apiRecord(visibleItems(await wishlistWithProducts(req.user.id))),
  });
});

exports.removeFromWishlist = asyncHandler(async (req, res) => {
  const result = await prisma.wishlistItem.deleteMany({
    where: { productId: req.params.productId, wishlist: { userId: req.user.id } },
  });
  if (!result.count) return res.status(404).json({ success: false, message: 'Product not found in wishlist' });
  res.json({
    success: true,
    message: 'Product removed from wishlist',
    items: apiRecord(visibleItems(await wishlistWithProducts(req.user.id))),
  });
});

exports.clearWishlist = asyncHandler(async (req, res) => {
  await prisma.wishlistItem.deleteMany({ where: { wishlist: { userId: req.user.id } } });
  res.json({ success: true, message: 'Wishlist cleared successfully', items: [] });
});

exports.checkWishlistItem = asyncHandler(async (req, res) => {
  const count = await prisma.wishlistItem.count({
    where: {
      productId: req.params.productId,
      product: { isActive: true },
      wishlist: { userId: req.user.id },
    },
  });
  res.json({ success: true, inWishlist: count > 0 });
});

exports.mergeWishlist = asyncHandler(async (req, res) => {
  const productIds = [...new Set(req.body.products)];
  const wishlist = await prisma.wishlist.upsert({
    where: { userId: req.user.id },
    create: { userId: req.user.id },
    update: {},
  });
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    select: { id: true },
  });
  await prisma.wishlistItem.createMany({
    data: products.map(({ id }) => ({ wishlistId: wishlist.id, productId: id })),
    skipDuplicates: true,
  });
  res.json({
    success: true,
    message: 'Wishlist merged successfully',
    items: apiRecord(visibleItems(await wishlistWithProducts(req.user.id))),
  });
});
