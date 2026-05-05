export const formatNumber = (
  value: number,
  maximumFractionDigits = 6,
): string => {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
  }).format(value);
};

export const formatUsd = (value: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 4,
  }).format(value);
};
