const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const { asyncHandler } = require('../middleware/errorHandler');

const reviewInclude = { user: { select: { id: true, name: true, avatar: true } } };

const updateProductRating = async (tx, productId) => {
  const aggregate = await tx.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await tx.product.update({
    where: { id: productId },
    data: {
      rating: aggregate._avg.rating || 0,
      reviewCount: aggregate._count._all,
    },
  });
};

exports.getReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: { productId: req.params.productId },
    include: reviewInclude,
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, reviews: apiRecord(reviews) });
});

exports.addReview = asyncHandler(async (req, res) => {
  const review = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: req.params.productId } });
    if (!product) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }
    const created = await tx.review.create({
      data: {
        userId: req.user.id,
        productId: req.params.productId,
        rating: Number(req.body.rating),
        title: req.body.title,
        comment: req.body.comment,
      },
      include: reviewInclude,
    });
    await updateProductRating(tx, req.params.productId);
    return created;
  });
  res.status(201).json({ success: true, review: apiRecord(review) });
});

exports.updateReview = asyncHandler(async (req, res) => {
  const result = await prisma.review.updateMany({
    where: { id: req.params.id, userId: req.user.id },
    data: { rating: Number(req.body.rating), title: req.body.title, comment: req.body.comment },
  });
  if (!result.count) return res.status(404).json({ success: false, message: 'Review not found' });
  const review = await prisma.review.findUnique({
    where: { id: req.params.id },
    include: reviewInclude,
  });
  await prisma.$transaction((tx) => updateProductRating(tx, review.productId));
  res.json({ success: true, review: apiRecord(review) });
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await prisma.review.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
  await prisma.$transaction(async (tx) => {
    await tx.review.delete({ where: { id: review.id } });
    await updateProductRating(tx, review.productId);
  });
  res.json({ success: true, message: 'Review deleted successfully' });
});
