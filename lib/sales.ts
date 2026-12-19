import data from "./data.json";
export const years = ["2024", "2023", "2022"] as const;
export type Year = (typeof years)[number];
export const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(
  " ",
);
export function report(year: Year, minimum: number) {
  return data[year]
    .map((sales, i) => ({ month: months[i], sales }))
    .filter((row) => row.sales >= minimum);
}
export type Row = ReturnType<typeof report>[number];
