import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import { formatMoney } from "@/lib/utils.js";

const TYPE_ORDER = [
  "TRANSPORT",
  "STAY",
  "FOOD",
  "SIGHTSEEING",
  "ADVENTURE",
  "SHOPPING",
  "OTHER",
];

export function BudgetChart({ breakdown, byStop }) {
  const pieData = TYPE_ORDER.map((key) => ({
    name: ACTIVITY_TYPE_META[key]?.label || key,
    value: breakdown?.[key] ?? 0,
    fill: ACTIVITY_TYPE_META[key]?.chartFill || "#94a3b8",
  })).filter((d) => d.value > 0);

  const barData = (byStop || []).map((row) => ({
    name: row.cityName?.slice(0, 12) || `Stop ${row.stopId}`,
    total: row.total,
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-4">
        <p className="mb-4 text-sm font-medium text-slate-300">Spend by category</p>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} stroke="#0f172a" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid #1e293b",
                  borderRadius: "12px",
                  color: "#e2e8f0",
                }}
                formatter={(value) => [`$${Number(value).toFixed(0)}`, "Amount"]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-4">
        <p className="mb-4 text-sm font-medium text-slate-300">Spend by stop</p>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <Tooltip
                cursor={{ fill: "rgba(99,102,241,0.08)" }}
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid #1e293b",
                  borderRadius: "12px",
                  color: "#e2e8f0",
                }}
                formatter={(value) => [formatMoney(value), "Total"]}
              />
              <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
