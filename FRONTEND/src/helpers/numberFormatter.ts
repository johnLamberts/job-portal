export const formatNumber = (val: number) => {
  return new Intl.NumberFormat().format(val);
};
