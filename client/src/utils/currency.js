export const formatCurrency = (amount) => {
  const value = Number(amount);
  if (!Number.isFinite(value)) {
    return 'Rs —';
  }

  return `Rs ${value.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};
