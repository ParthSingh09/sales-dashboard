import { CircleDollarSign, CalendarDays, Trophy } from "lucide-react";
import { Row } from "lib/sales";
import { money } from "../atoms/money";
export default function Metrics({ rows }: { rows: Row[] }) {
  const total = rows.reduce((s, r) => s + r.sales, 0);
  const peak = rows.reduce<Row | undefined>(
    (p, r) => (!p || r.sales > p.sales ? r : p),
    undefined,
  );
  return (
    <div className="grid sm:grid-cols-3 gap-4 my-6">
      {[
        {
          Icon: CircleDollarSign,
          label: "Total sales",
          value: money(total),
          detail:
            rows.length +
            (rows.length === 1 ? " month included" : " months included"),
          color: "#5548e8",
        },
        {
          Icon: CalendarDays,
          label: "Monthly average",
          value: peak ? money(total / rows.length) : "—",
          detail: "Per included month",
          color: "#00856b",
        },
        {
          Icon: Trophy,
          label: "Best month",
          value: peak?.month ?? "—",
          detail: peak ? money(peak.sales) + " in sales" : "No sales",
          color: "#c0750b",
        },
      ].map(({ Icon, label, value, detail, color }) => (
        <article key={label} className="panel p-5 relative">
          <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
            <span
              style={{ color, background: color + "12" }}
              className="p-2 rounded-xl"
            >
              <Icon size={19} />
            </span>
            {label}
          </div>
          <div className="text-3xl font-semibold tracking-tight mt-3">
            {value}
          </div>
          <div className="text-sm text-slate-500 mt-1">{detail}</div>
        </article>
      ))}
    </div>
  );
}
