import { years, report } from "lib/sales";
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const year = years.find((y) => y === (params.get("year") ?? years[0]));
  const min = params.get("min") ?? "0";
  if (!year || !/^\d+(\.\d+)?$/.test(min) || !Number.isFinite(Number(min)))
    return Response.json(
      { error: "Choose 2022–2024 and a nonnegative minimum." },
      { status: 400 },
    );
  return Response.json(report(year, Number(min)));
}
