export const money = (value: number) =>
  "$" + Math.round(value).toLocaleString("en-US");
