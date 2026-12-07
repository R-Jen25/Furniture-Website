const { Prisma } = require('@prisma/client');

const apiRecord = (value) => {
  if (Array.isArray(value)) {
    return value.map(apiRecord);
  }
  if (value instanceof Prisma.Decimal) {
    return value.toNumber();
  }
  if (!value || typeof value !== 'object' || value instanceof Date) {
    return value;
  }

  const record = Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, apiRecord(child)])
  );
  if (typeof value.id === 'string') {
    record._id = value.id;
  }
  return record;
};

module.exports = apiRecord;
