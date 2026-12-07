const { randomUUID } = require('crypto');
const cloudinary = require('../config/cloudinary');
const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const { asyncHandler } = require('../middleware/errorHandler');
const multer = require('multer');

const categories = ['Sofas', 'Beds', 'Dining', 'Chairs', 'Storage', 'Decor'];
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith('image/')) return callback(null, true);
    return callback(new Error('Only image files are allowed'));
  },
});

const uploadImages = (req, res, next) => {
  upload.array('images', 10)(req, res, async (error) => {
    if (error) return res.status(400).json({ success: false, message: error.message });
    const files = req.files || [];
    if (!files.length) {
      if (req.path.endsWith('/upload')) {
        return res.status(400).json({ success: false, message: 'Select at least one product photo' });
      }
      return next();
    }

    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({
        success: false,
        message: 'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the root .env file',
      });
    }

    try {
      req.uploadedImages = await Promise.all(files.map((file) => new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'vijaya-furnishers/products', resource_type: 'image' },
          (uploadError, result) => {
            if (uploadError) return reject(uploadError);
            if (!result?.secure_url) return reject(new Error('Image provider returned no image URL'));
            return resolve(result.secure_url);
          }
        );
        stream.end(file.buffer);
      })));

      if (req.path.endsWith('/upload')) {
        return res.status(201).json({ success: true, images: req.uploadedImages });
      }
      return next();
    } catch (uploadError) {
      return next(uploadError);
    }
  });
};

const parseJsonField = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

exports.getProducts = asyncHandler(async (req, res) => {
  const page = Number.parseInt(req.query.page, 10) || 1;
  const limit = Number.parseInt(req.query.limit, 10) || 12;
  const where = {
    isActive: true,
    ...(req.query.category && { category: req.query.category }),
    ...(req.query.inStock === 'true' && { stock: { gt: 0 } }),
    ...(req.query.minPrice || req.query.maxPrice) && {
      price: {
        ...(req.query.minPrice && { gte: Number(req.query.minPrice) }),
        ...(req.query.maxPrice && { lte: Number(req.query.maxPrice) }),
      },
    },
    ...(req.query.minRating && { rating: { gte: Number(req.query.minRating) } }),
    ...(req.query.search && {
      OR: [
        { name: { contains: req.query.search, mode: 'insensitive' } },
        { description: { contains: req.query.search, mode: 'insensitive' } },
      ],
    }),
  };
  const sortMap = {
    price_asc: { price: 'asc' },
    price_desc: { price: 'desc' },
    rating: { rating: 'desc' },
    popular: { reviewCount: 'desc' },
    name_asc: { name: 'asc' },
    newest: { createdAt: 'desc' },
  };
  const [products, total, categoryRows] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: sortMap[req.query.sort] || sortMap.newest,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
    prisma.product.findMany({ where: { isActive: true }, distinct: ['category'], select: { category: true } }),
  ]);
  res.json({
    success: true,
    products: apiRecord(products),
    categories: categoryRows.map((row) => row.category).sort(),
    total,
    page,
    limit,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

exports.getProductById = asyncHandler(async (req, res) => {
  const idOrSlug = req.params.idOrSlug;
  const where = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idOrSlug)
    ? { id: idOrSlug, isActive: true }
    : { slug: idOrSlug.toLowerCase(), isActive: true };
  const product = await prisma.product.findFirst({ where });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product: apiRecord(product) });
});

exports.getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });
  res.json({ success: true, products: apiRecord(products) });
});

exports.getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  const related = await prisma.product.findMany({
    where: { id: { not: product.id }, category: product.category, isActive: true },
    orderBy: [{ rating: 'desc' }, { reviewCount: 'desc' }],
    take: 4,
  });
  res.json({ success: true, products: apiRecord(related) });
});

exports.uploadProductImages = uploadImages;

exports.createProduct = asyncHandler(async (req, res) => {
  const { name, category, description, price, oldPrice, colors, material, dimensions, stock, isFeatured, images } = req.body;
  const slugBase = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const slug = `${slugBase}-${randomUUID().slice(0, 8)}`;
  const product = await prisma.product.create({
    data: {
      name: name.trim(),
      slug,
      category,
      description: description.trim(),
      price: Number(price),
      ...(oldPrice !== undefined && oldPrice !== '' && { oldPrice: Number(oldPrice) }),
      images: [...(req.uploadedImages || []), ...parseJsonField(images, [])],
      colors: parseJsonField(colors, []),
      material: material || null,
      dimensions: parseJsonField(dimensions, undefined),
      stock: Number(stock) || 0,
      isFeatured: parseJsonField(isFeatured, false) === true || isFeatured === 'true',
    },
  });
  res.status(201).json({ success: true, product: apiRecord(product) });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'category', 'description', 'price', 'oldPrice', 'colors', 'material', 'dimensions', 'stock', 'isFeatured', 'isActive', 'images'];
  const data = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) data[field] = req.body[field];
  }
  for (const field of ['price', 'oldPrice']) {
    if (data[field] !== undefined) data[field] = Number(data[field]);
  }
  for (const field of ['colors', 'dimensions', 'images', 'isFeatured']) {
    if (data[field] !== undefined) data[field] = parseJsonField(data[field], data[field]);
  }
  if (req.uploadedImages?.length) data.images = [...(data.images || []), ...req.uploadedImages];
  if (data.name) data.slug = `${data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}-${randomUUID().slice(0, 8)}`;
  const product = await prisma.product.update({
    where: { id: req.params.id },
    data,
  });
  res.json({ success: true, product: apiRecord(product) });
});

exports.getCategories = asyncHandler(async (req, res) => {
  res.json({ success: true, categories });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  await prisma.product.update({ where: { id: req.params.id }, data: { isActive: false } });
  res.json({ success: true, message: 'Product deactivated successfully' });
});
