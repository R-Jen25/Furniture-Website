const prisma = require('../config/db');
const apiRecord = require('../utils/apiRecord');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAddresses = asyncHandler(async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  res.json({ success: true, addresses: apiRecord(addresses) });
});

exports.addAddress = asyncHandler(async (req, res) => {
  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    }
    return tx.address.create({
      data: { ...req.body, userId: req.user.id, country: req.body.country || 'Nepal' },
    });
  });
  res.status(201).json({ success: true, address: apiRecord(address) });
});

exports.updateAddress = asyncHandler(async (req, res) => {
  const address = await prisma.$transaction(async (tx) => {
    if (req.body.isDefault) {
      await tx.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    }
    const result = await tx.address.updateMany({
      where: { id: req.params.id, userId: req.user.id },
      data: req.body,
    });
    if (!result.count) return null;
    return tx.address.findUnique({ where: { id: req.params.id } });
  });
  if (!address) return res.status(404).json({ success: false, message: 'Address not found' });
  res.json({ success: true, address: apiRecord(address) });
});

exports.deleteAddress = asyncHandler(async (req, res) => {
  const result = await prisma.address.deleteMany({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!result.count) return res.status(404).json({ success: false, message: 'Address not found' });
  res.json({ success: true, message: 'Address deleted successfully' });
});

exports.setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await prisma.$transaction(async (tx) => {
    const existing = await tx.address.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return null;
    await tx.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    return tx.address.update({ where: { id: existing.id }, data: { isDefault: true } });
  });
  if (!address) return res.status(404).json({ success: false, message: 'Address not found' });
  res.json({ success: true, address: apiRecord(address) });
});
