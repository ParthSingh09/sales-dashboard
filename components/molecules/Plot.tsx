import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { Row } from "lib/sales";
import { money } from "../atoms/money";
export type Mode = "Bar" | "Line" | "Pie";
export default function Plot({ rows, mode }: { rows: Row[]; mode: Mode }) {
  const tooltip = (
    <Tooltip
      cursor={{ fill: "#f0f5ee" }}
      formatter={(v) => money(Number(v))}
      contentStyle={{ borderRadius: 12 }}
    />
  );
  const axes = (
    <>
      <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#dde2ec" />
      <XAxis
        dataKey="month"
        axisLine={false}
        tickLine={false}
        tickMargin={12}
        minTickGap={5}
      />
      <YAxis
        tickFormatter={(v) => "$" + v / 1000 + "k"}
        axisLine={false}
        tickLine={false}
        width={53}
      />
      {tooltip}
    </>
  );
  return (
    <div className="h-[320px] text-xs text-slate-500 mt-6">
      <ResponsiveContainer width="100%" height="100%">
        {mode === "Pie" ? (
          <PieChart>
            <Pie
              nameKey="month"
              dataKey="sales"
              data={rows}
              innerRadius="55%"
              outerRadius="90%"
            >
              {rows.map((r, i) => (
                <Cell key={r.month} fill={`hsl(${145 + i * 27},36%,48%)`} />
              ))}
            </Pie>
            <Legend />
            {tooltip}
          </PieChart>
        ) : mode === "Line" ? (
          <LineChart data={rows} margin={{ right: 16, top: 12, bottom: 10 }}>
            {axes}
            <Line
              dataKey="sales"
              name="Sales"
              stroke="#276550"
              strokeWidth={3}
              dot={{ r: 4 }}
            />
          </LineChart>
        ) : (
          <BarChart data={rows} margin={{ right: 5, top: 12, bottom: 10 }}>
            {axes}
            <Bar
              dataKey="sales"
              name="Sales"
              fill="#33755d"
              radius={[7, 7, 0, 0]}
              maxBarSize={46}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
