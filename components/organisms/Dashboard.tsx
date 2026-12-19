"use client";
import { useState, useEffect } from "react";
import {
  Download,
  ChartColumn,
  ChartSpline,
  ChartPie,
  ArrowUpRight,
  ArrowDownRight,
  LayoutDashboard,
  Table2,
  Leaf,
  ChevronRight,
  RotateCcw,
  Database,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import { years, Row, Year, report } from "lib/sales";
import { money } from "../atoms/money";
import Plot, { Mode } from "../molecules/Plot";
type RequestState =
  | { status: "ready"; key: string; rows: Row[] }
  | { status: "error"; key: string };
export default function Dashboard({ initial }: { initial: Row[] }) {
  const [year, setYear] = useState<Year>("2024"),
    [min, setMin] = useState(""),
    [mode, setMode] = useState<Mode>("Bar"),
    [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<RequestState>({
    status: "ready",
    key: "2024:0",
    rows: initial,
  });
  const key = year + ":" + (min || 0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/sales?" +
            new URLSearchParams({ year, min: String(Number(min || "0")) }),
          { signal: controller.signal },
        );
        if (!response.ok) throw Error("Request failed");
        const rows: Row[] = await response.json();
        if (!controller.signal.aborted)
          setResult({ status: "ready", key, rows });
      } catch {
        if (!controller.signal.aborted) setResult({ status: "error", key });
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [year, min, key, attempt]);
  const loading = result.key !== key;
  const rows = result.status === "ready" && !loading ? result.rows : [];
  const total = rows.reduce((s, r) => s + r.sales, 0);
  const prior =
    year === "2022"
      ? []
      : report(String(Number(year) - 1) as Year, 0).filter((r) =>
          rows.some((v) => v.month === r.month),
        );
  const priorTotal = prior.reduce((s, r) => s + r.sales, 0);
  const growth = priorTotal ? (total / priorTotal - 1) * 100 : null;
  const best = rows.reduce<Row | undefined>(
    (p, r) => (!p || r.sales > p.sales ? r : p),
    undefined,
  );
  const annual = years
    .map((y) => ({
      year: y,
      total: report(y, 0).reduce((s, r) => s + r.sales, 0),
    }))
    .reverse();
  const csv = [
    "Year,Month,Sales",
    ...rows.map((r) => [year, r.month, r.sales].join(",")),
  ].join("\n");
  const exportCsv = () => {
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "ledger-sales-" + year + ".csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="app-shell">
      <a className="skip" href="#main">
        Skip to dashboard
      </a>
      <aside className="sidebar">
        <a href="/dashboard" className="brand">
          <span className="brand-icon">
            <Leaf size={22} />
          </span>
          ledger<span className="brand-dot">.</span>
        </a>
        <div className="workspace">
          <span className="workspace-avatar">L</span>
          <div>
            Ledger workspace<small>Sales intelligence</small>
          </div>
          <ChevronRight size={14} />
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          <a href="#main" className="nav-active">
            <LayoutDashboard size={18} />
            Overview<span>01</span>
          </a>
          <a href="#breakdown">
            <Table2 size={18} />
            Monthly breakdown
          </a>
          <a href="#source">
            <Database size={18} />
            Data source
          </a>
        </nav>
        <div className="side-bottom">
          <div className="side-note">
            <span className="online-dot" /> Your data, in perspective.
            <p>
              Three years of sales.
              <br />
              One clear picture.
            </p>
            <a href="#comparison">
              Explore the numbers <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="profile">
            <span>LW</span>
            <div>
              Ledger workspace<small>Analytics edition</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span>
            Workspace <ChevronRight size={13} /> <strong>Overview</strong>
          </span>
          <span className="dataset-pill">
            <i /> Kaggle dataset
          </span>
        </header>
        <main id="main">
          <div className="page-heading">
            <div>
              <p className="eyebrow">YOUR BUSINESS AT A GLANCE</p>
              <h1>Every sale tells a story.</h1>
              <p className="subheading">
                See the patterns. Understand your performance.
              </p>
            </div>
            <button
              className="button secondary"
              disabled={!rows.length}
              onClick={exportCsv}
            >
              <Download size={16} />
              Export report
            </button>
          </div>
          <section className="hero" aria-label="Annual overview">
            <div className="hero-copy">
              <span className="hero-label">
                <span /> SALES INTELLIGENCE
              </span>
              <h2>
                A clearer view of
                <br />
                your next move.
              </h2>
              <p>
                Explore your sales across 2022, 2023 and 2024.
                <br />
                Turn monthly numbers into meaningful insights.
              </p>
              <a href="#performance">
                Explore performance <ArrowRight size={16} />
              </a>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="art-caption">
                A YEAR IN PERSPECTIVE <ArrowUpRight size={15} />
              </div>
              <div className="art-bars">
                {[35, 48, 41, 65, 56, 75, 67, 88, 78, 100].map((v, i) => (
                  <i key={i} style={{ height: v + "%" }} />
                ))}
              </div>
              <span className="art-base">
                JAN <span>DEC</span>
              </span>
            </div>
          </section>
          <div id="performance" className="section-toolbar">
            <div>
              <h2>Performance overview</h2>
              <p>Monthly revenue for your selected year</p>
            </div>
            <div className="year-tabs" aria-label="Sales year">
              {years.map((y) => (
                <button
                  key={y}
                  aria-pressed={year === y}
                  onClick={() => setYear(y)}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
          <div className="metrics" aria-busy={loading}>
            {[
              {
                label: "Total revenue",
                value: loading ? "…" : money(total),
                foot:
                  growth === null
                    ? "First year in dataset"
                    : Math.abs(growth).toFixed(1) +
                      "% vs " +
                      (Number(year) - 1),
                icon: ChartColumn,
                badge:
                  growth === null
                    ? "neutral"
                    : growth >= 0
                      ? "positive"
                      : "negative",
              },
              {
                label: "Monthly average",
                value: loading
                  ? "…"
                  : rows.length
                    ? money(total / rows.length)
                    : "—",
                foot: rows.length + " months in selection",
                icon: ChartSpline,
                badge: "neutral",
              },
              {
                label: "Highest performing month",
                value: loading ? "…" : (best?.month ?? "—"),
                foot: best
                  ? money(best.sales) + " revenue"
                  : "No matching months",
                icon: ArrowUpRight,
                badge: "neutral",
              },
            ].map(({ label, value, foot, icon: Icon, badge }, i) => (
              <article className={"metric metric-" + i} key={label}>
                <div className="metric-label">
                  {label}
                  <Icon size={18} />
                </div>
                <strong>{value}</strong>
                <div className="metric-footer">
                  <span className={badge}>
                    {i === 0 && growth !== null ? (
                      growth >= 0 ? (
                        <ArrowUpRight size={13} />
                      ) : (
                        <ArrowDownRight size={13} />
                      )
                    ) : null}
                    {foot}
                  </span>
                  <span>{year}</span>
                </div>
              </article>
            ))}
          </div>
          <div className="analysis-grid">
            <section className="card chart-card">
              <div className="card-heading">
                <div>
                  <h2>Revenue over time</h2>
                  <p>
                    <span className="legend-dot" /> Monthly sales · {year}
                  </p>
                </div>
                <div className="chart-tabs" aria-label="Chart type">
                  {(
                    [
                      ["Bar", ChartColumn],
                      ["Line", ChartSpline],
                      ["Pie", ChartPie],
                    ] as const
                  ).map(([name, Icon]) => (
                    <button
                      key={name}
                      aria-label={name + " chart"}
                      aria-pressed={mode === name}
                      onClick={() => setMode(name)}
                    >
                      <Icon size={15} />
                      <span>{name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="filter-row">
                <label>
                  <SlidersHorizontal size={14} />
                  Minimum sales <span>$</span>
                  <input
                    aria-label="Minimum monthly sales"
                    placeholder="0"
                    inputMode="decimal"
                    value={min}
                    onChange={(e) => {
                      if (/^\d{0,9}(\.\d{0,2})?$/.test(e.target.value))
                        setMin(e.target.value);
                    }}
                  />
                </label>
                {min && (
                  <button onClick={() => setMin("")}>
                    <RotateCcw size={12} />
                    Reset
                  </button>
                )}
                <span>{rows.length} of 12 months</span>
              </div>
              {loading ? (
                <div className="chart-state" role="status">
                  <span className="spinner" />
                  Updating your report
                </div>
              ) : result.status === "error" ? (
                <div className="chart-state" role="alert">
                  <h3>We couldn't load sales.</h3>
                  <button
                    className="button secondary"
                    onClick={() => setAttempt((v) => v + 1)}
                  >
                    Try again
                  </button>
                </div>
              ) : rows.length ? (
                <Plot rows={rows} mode={mode} />
              ) : (
                <div className="chart-state" role="status">
                  <ChartColumn size={30} />
                  <h3>No months match this filter</h3>
                  <p>Lower the minimum to include more months.</p>
                  <button
                    className="button secondary"
                    onClick={() => setMin("")}
                  >
                    Clear minimum
                  </button>
                </div>
              )}
              <div className="chart-caption">
                Monthly aggregated sales <span>USD · January to December</span>
              </div>
            </section>
            <aside className="card comparison" id="comparison">
              <span className="eyebrow">THE BIGGER PICTURE</span>
              <h2>
                Three years.
                <br />
                Side by side.
              </h2>
              <p>Annual revenue, before filters.</p>
              <div className="year-comparison">
                {annual.map((a) => (
                  <button
                    key={a.year}
                    onClick={() => {
                      setYear(a.year);
                      setMin("");
                    }}
                    aria-label={"View " + a.year}
                  >
                    <span>
                      {a.year}
                      {a.year === year && <small>SELECTED</small>}
                      <strong>{money(a.total)}</strong>
                    </span>
                    <i>
                      <b
                        style={{
                          width:
                            (a.total /
                              Math.max(...annual.map((v) => v.total))) *
                              100 +
                            "%",
                        }}
                      />
                    </i>
                  </button>
                ))}
              </div>
              <div className="comparison-note">
                <ArrowUpRight size={19} />
                <p>
                  <strong>
                    {annual.reduce((p, r) => (p.total > r.total ? p : r)).year}{" "}
                    leads the way
                  </strong>
                  The strongest full year in this dataset.
                </p>
              </div>
            </aside>
          </div>
          <section id="breakdown" className="card breakdown">
            <div className="card-heading">
              <div>
                <h2>Behind the numbers</h2>
                <p>A closer look at each month in {year}</p>
              </div>
              <span className="count-pill">
                {rows.length} {rows.length === 1 ? "month" : "months"}
              </span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>MONTH</th>
                    <th>REVENUE</th>
                    <th>SHARE OF SELECTION</th>
                    <th>VS. PRIOR YEAR</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const prev = prior.find((p) => p.month === r.month);
                    const change = prev
                      ? (r.sales / prev.sales - 1) * 100
                      : null;
                    return (
                      <tr key={r.month}>
                        <td>
                          <span className="month-avatar">
                            {r.month.slice(0, 1)}
                          </span>
                          {r.month} {year}
                          {r.month === best?.month && (
                            <span className="best-pill">Top month</span>
                          )}
                        </td>
                        <td>{money(r.sales)}</td>
                        <td>
                          <div className="share-cell">
                            <span>{((r.sales / total) * 100).toFixed(1)}%</span>
                            <i>
                              <b
                                style={{ width: (r.sales / total) * 100 + "%" }}
                              />
                            </i>
                          </div>
                        </td>
                        <td>
                          {change === null ? (
                            <span className="muted">No prior year</span>
                          ) : (
                            <span
                              className={change >= 0 ? "positive" : "negative"}
                            >
                              {change >= 0 ? (
                                <ArrowUpRight size={13} />
                              ) : (
                                <ArrowDownRight size={13} />
                              )}{" "}
                              {Math.abs(change).toFixed(1)}%
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!rows.length && (
                <p className="empty-table">
                  {loading
                    ? "Loading monthly details…"
                    : "No monthly details to display."}
                </p>
              )}
            </div>
          </section>
          <footer id="source">
            <span className="footer-brand">
              <Leaf size={15} /> ledger.
            </span>
            <p>
              Source{" "}
              <a
                href="https://www.kaggle.com/datasets/zahranusratt/e-commerce-orders-and-sales-performance-dataset"
                target="_blank"
                rel="noreferrer"
              >
                Kaggle e-commerce orders <ArrowUpRight size={12} />
              </a>{" "}
              · CC0 · Bundled snapshot
            </p>
            <span>USD display assumption</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
