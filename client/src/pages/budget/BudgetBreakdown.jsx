import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Calculator,
  DollarSign,
  FileDown,
  MapPin,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { formatMoney } from "@/lib/utils.js";
import { usePDFExport } from "@/hooks/usePDFExport.js";

const CAT_COLORS = {
  TRANSPORT: "#6366f1",
  STAY: "#8b5cf6",
  FOOD: "#f59e0b",
  SIGHTSEEING: "#2d6a4f",
  ADVENTURE: "#10b981",
  SHOPPING: "#e76f51",
  OTHER: "#9ca3af",
};

export default function BudgetBreakdown({ embedded }) {
  const { tripId } = useParams();
  const { exportPDF, exporting } = usePDFExport();
  const [sort, setSort] = useState({ key: "date", dir: "asc" });

  const fetchBudget = useCallback(() => unwrap(api.get(`/trips/${tripId}/budget`)), [tripId]);
  const { data: budget, loading } = useFetch(fetchBudget, [tripId]);

  const pieData = useMemo(() => {
    if (!budget?.breakdown) return [];
    const total = budget.total || 1;
    return Object.entries(budget.breakdown)
      .filter(([, v]) => v > 0)
      .map(([key, amount]) => ({
        name: ACTIVITY_TYPE_META[key]?.label || key,
        key,
        value: amount,
        pct: Math.round((amount / total) * 1000) / 10,
      }));
  }, [budget]);

  const barData = useMemo(
    () =>
      (budget?.byStop || []).map((s) => ({
        name: s.cityName,
        cost: s.total,
      })),
    [budget],
  );

  const timeline = budget?.dailyTimeline || [];

  const lineItems = budget?.lineItems || [];

  const sortedRows = useMemo(() => {
    const rows = [...lineItems];
    const { key, dir } = sort;
    const mul = dir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (key === "cost") return (a.cost - b.cost) * mul;
      if (key === "category") return String(a.category).localeCompare(String(b.category)) * mul;
      if (key === "activity") return String(a.activity).localeCompare(String(b.activity)) * mul;
      if (key === "city") return String(a.city).localeCompare(String(b.city)) * mul;
      return String(a.date).localeCompare(String(b.date)) * mul;
    });
    return rows;
  }, [lineItems, sort]);

  const mostExpensiveStop = useMemo(() => {
    const stops = budget?.byStop || [];
    if (!stops.length) return null;
    return stops.reduce((best, s) => (s.total > best.total ? s : best), stops[0]);
  }, [budget]);

  function toggleSort(key) {
    setSort((s) =>
      s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" },
    );
  }

  if (loading || !budget) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  const tripName = budget.trip?.name || "Trip";
  const start = budget.trip?.startDate;
  const end = budget.trip?.endDate;
  const dateSubtitle =
    start && end
      ? `${new Date(start).toLocaleDateString(undefined, { month: "short", day: "numeric" })} — ${new Date(end).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`
      : "";

  const tableTotal = sortedRows.reduce((s, r) => s + (Number(r.cost) || 0), 0);

  return (
    <div className={embedded ? "space-y-8" : "page-enter space-y-10 p-6 md:p-8"}>
      {!embedded ? (
        <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="font-display text-[32px] font-semibold text-[#1a1a2e]">Trip Budget</h1>
            <p className="mt-1 text-sm text-stone-500">
              {tripName}
              {dateSubtitle ? ` · ${dateSubtitle}` : ""}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="md"
            icon={FileDown}
            loading={exporting}
            disabled={exporting}
            onClick={() => exportPDF(Number(tripId), tripName)}
          >
            Export PDF
          </Button>
        </header>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Total estimated"
          value={formatMoney(budget.total)}
          icon={DollarSign}
          tone="green"
        />
        <StatTile
          label="Avg per day"
          value={formatMoney(budget.avgPerDay)}
          icon={Calculator}
          tone="amber"
        />
        <StatTile
          label="Most expensive stop"
          value={mostExpensiveStop ? mostExpensiveStop.cityName : "—"}
          sub={mostExpensiveStop ? formatMoney(mostExpensiveStop.total) : ""}
          icon={MapPin}
          tone="coral"
        />
        <StatTile
          label="Activities"
          value={String(budget.activitiesCount ?? lineItems.length)}
          icon={Zap}
          tone="indigo"
        />
      </div>

      {budget.overBudgetDays?.length ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/60 bg-amber-50/80 px-4 py-3 text-sm text-[#1a1a2e]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Days above typical spend</p>
            <p className="mt-1 text-xs text-stone-600">
              These dates exceeded ~135% of your average daily budget:{" "}
              <span className="font-mono">{budget.overBudgetDays.join(", ")}</span>
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-display text-lg font-semibold text-[#1a1a2e]">Spending by Category</h2>
          <div className="relative mx-auto mt-4 h-[300px] w-full max-w-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={130}
                  paddingAngle={2}
                  animationBegin={0}
                  animationDuration={800}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.key} fill={CAT_COLORS[entry.key] || CAT_COLORS.OTHER} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, _n, p) => [
                    `${formatMoney(value)} (${p.payload.pct}% of total)`,
                    p.payload.name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
              <p className="text-xs text-stone-400">Total</p>
              <p className="font-display text-xl font-bold text-[#2d6a4f]">{formatMoney(budget.total)}</p>
            </div>
          </div>
          <ul className="mt-4 space-y-2">
            {pieData.map((row) => (
              <li key={row.key} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: CAT_COLORS[row.key] || CAT_COLORS.OTHER }}
                  />
                  <span className="text-stone-700">{row.name}</span>
                </span>
                <span className="text-stone-500">
                  {formatMoney(row.value)}{" "}
                  <span className="text-xs text-stone-400">({row.pct}%)</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-6">
          <h2 className="font-display text-lg font-semibold text-[#1a1a2e]">Cost per City</h2>
          <div className="mt-4 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left: 8, right: 48 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#52b788" />
                    <stop offset="100%" stopColor="#2d6a4f" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => formatMoney(v)} stroke="#6b7280" />
                <YAxis type="category" dataKey="name" width={100} tick={{ fill: "#6b7280", fontSize: 11 }} />
                <Tooltip formatter={(v) => formatMoney(v)} />
                <Bar dataKey="cost" fill="url(#barGrad)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="card p-6">
        <h2 className="font-display text-lg font-semibold text-[#1a1a2e]">Daily Spending Timeline</h2>
        <p className="text-xs text-stone-500">Cumulative cost across scheduled activities</p>
        <div className="mt-4 h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeline}>
              <defs>
                <linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2d6a4f" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#2d6a4f" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 10 }} />
              <YAxis tickFormatter={(v) => formatMoney(v)} tick={{ fill: "#6b7280", fontSize: 10 }} />
              <Tooltip
                formatter={(value, name) =>
                  name === "cumulative" ? [formatMoney(value), "Cumulative"] : [formatMoney(value), name]
                }
                labelFormatter={(l) => l}
              />
              <Area
                type="monotone"
                dataKey="cumulative"
                stroke="#2d6a4f"
                strokeWidth={2}
                fill="url(#areaGreen)"
                dot={{ r: 3, fill: "#2d6a4f" }}
                animationDuration={800}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-stone-100 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[#1a1a2e]">Detailed Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="sticky top-0 z-10 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="cursor-pointer px-4 py-3" onClick={() => toggleSort("category")}>
                  Category {sort.key === "category" ? (sort.dir === "asc" ? "↑" : "↓") : ""}
                </th>
                <th className="cursor-pointer px-4 py-3" onClick={() => toggleSort("activity")}>
                  Activity {sort.key === "activity" ? (sort.dir === "asc" ? "↑" : "↓") : ""}
                </th>
                <th className="cursor-pointer px-4 py-3" onClick={() => toggleSort("city")}>
                  City {sort.key === "city" ? (sort.dir === "asc" ? "↑" : "↓") : ""}
                </th>
                <th className="cursor-pointer px-4 py-3" onClick={() => toggleSort("date")}>
                  Date {sort.key === "date" ? (sort.dir === "asc" ? "↑" : "↓") : ""}
                </th>
                <th className="cursor-pointer px-4 py-3 text-right" onClick={() => toggleSort("cost")}>
                  Cost {sort.key === "cost" ? (sort.dir === "asc" ? "↑" : "↓") : ""}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row, i) => (
                <tr
                  key={`${row.activity}-${row.date}-${i}`}
                  className={cnRow(i)}
                >
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex rounded-full px-2 py-0.5 text-xs font-medium text-white"
                      style={{ background: CAT_COLORS[row.category] || CAT_COLORS.OTHER }}
                    >
                      {ACTIVITY_TYPE_META[row.category]?.label || row.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-stone-700">{row.activity}</td>
                  <td className="px-4 py-3 text-stone-600">{row.city}</td>
                  <td className="px-4 py-3 font-mono text-xs text-stone-500">{row.date}</td>
                  <td className="px-4 py-3 text-right font-medium text-stone-800">{formatMoney(row.cost)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#f0faf5] font-semibold text-[#2d6a4f]">
                <td colSpan={4} className="px-4 py-3">
                  Total
                </td>
                <td className="px-4 py-3 text-right">{formatMoney(tableTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}

function cnRow(i) {
  return i % 2 === 0 ? "border-t border-stone-100 bg-white" : "border-t border-stone-100 bg-stone-50/50";
}

function StatTile({ label, value, sub, icon: Icon, tone }) {
  const ring = {
    green: "bg-green-50 text-[#2d6a4f]",
    amber: "bg-amber-50 text-amber-700",
    coral: "bg-orange-50 text-[#e76f51]",
    indigo: "bg-indigo-50 text-indigo-600",
  }[tone];
  return (
    <div className="card p-5">
      <div className={`mb-3 inline-flex rounded-xl p-2 ${ring}`}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>
      <p className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</p>
      <p className="mt-1 font-display text-xl font-bold text-[#1a1a2e]">{value}</p>
      {sub ? <p className="mt-1 text-xs text-stone-500">{sub}</p> : null}
    </div>
  );
}
