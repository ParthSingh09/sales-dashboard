import assert from "node:assert/strict";
const base = process.env.BASE_URL || "http://127.0.0.1:3154";
async function get(query = "") {
  const response = await fetch(base + "/api/sales" + query);
  return { status: response.status, body: await response.json() };
}
const totals = { 2022: 3255970, 2023: 3786592, 2024: 3625319 };
for (const year of [2022, 2023, 2024]) {
  const { status, body } = await get("?year=" + year);
  assert.equal(status, 200);
  assert.equal(body.length, 12);
  assert.equal(new Set(body.map((r) => r.month)).size, 12);
  assert.equal(
    body.reduce((sum, r) => sum + r.sales, 0),
    totals[year],
  );
}
assert.deepEqual((await get("?year=2024&min=350000")).body, [
  { month: "May", sales: 373911 },
]);
assert.deepEqual((await get("?year=2024&min=999999999")).body, []);
assert.equal((await get("?year=2024&min=373911")).body.length, 1);
assert.equal((await get("?year=2024&min=373911.01")).body.length, 0);
for (const query of [
  "?year=2025",
  "?year=oops",
  "?min=-1",
  "?min=NaN",
  "?min=Infinity",
  "?min=",
  "?min=1e10",
]) {
  assert.equal((await get(query)).status, 400, query);
}
assert.equal((await get()).body.length, 12);
console.log(
  "Passed annual totals, 36 monthly records, threshold boundaries, empty results and invalid request checks.",
);
