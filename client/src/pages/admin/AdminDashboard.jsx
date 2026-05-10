import { useCallback } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { formatMoney } from "@/lib/utils.js";

export default function AdminDashboard() {
  const fetchStats = useCallback(() => unwrap(api.get("/admin/stats")), []);
  const { data: stats, loading: statsLoading } = useFetch(fetchStats, []);

  if (statsLoading && !stats) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const topCityRows = stats?.topCities || [];

  return (
    <div className="animate-fade-up space-y-10">
      <PageHeader
        title="Admin overview"
        description="Platform analytics and quick links to management tools."
      >
        <Button asChild variant="secondary" className="rounded-xl">
          <Link to="/admin/users">Users</Link>
        </Button>
        <Button asChild className="rounded-xl">
          <Link to="/admin/cities">Cities</Link>
        </Button>
        <Button asChild variant="secondary" className="rounded-xl">
          <Link to="/admin/activities">Activities</Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total users" value={stats?.totalUsers} />
        <Stat label="Total trips" value={stats?.totalTrips} />
        <Stat
          label="Most popular city"
          value={stats?.mostPopularCity?.name || "—"}
          sub={stats?.mostPopularCity?.country}
        />
        <Stat label="Total revenue (est.)" value={formatMoney(stats?.totalRevenue || 0)} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total activities" value={stats?.totalActivities} />
        <Stat label="Top city (stops)" value={topCityRows[0]?.name || "—"} sub={topCityRows[0]?.country} />
        <Stat
          label="Platform health"
          value="OK"
          sub="Seeded demo data"
        />
        <Stat label="Next review" value="—" sub="Set your ops cadence" />
      </div>

      <Card className="border-stone-200 shadow-card">
        <CardContent className="p-6">
          <p className="mb-4 text-sm font-medium text-ink">Trips created per day (last 30 days)</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.tripsPerDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" tick={{ fill: "#6b7280", fontSize: 10 }} />
                <YAxis stroke="#6b7280" tick={{ fill: "#6b7280", fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #e5e7eb",
                    borderRadius: "12px",
                    color: "#1a1a2e",
                  }}
                />
                <Bar dataKey="count" fill="#2d6a4f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-stone-200 shadow-card">
        <div className="border-b border-stone-100 px-4 py-3 text-sm font-semibold text-ink">
          Top cities by stop volume
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-muted-soft">
            <tr>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3 text-right">Stops</th>
            </tr>
          </thead>
          <tbody>
            {topCityRows.map((c) => (
              <tr key={c.id} className="border-t border-stone-100">
                <td className="px-4 py-3 text-ink">{c.name}</td>
                <td className="px-4 py-3 text-muted-soft">{c.country}</td>
                <td className="px-4 py-3 text-right font-mono text-ink">{c.stopCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Stat({ label, value, sub }) {
  return (
    <Card className="border-stone-200 shadow-card">
      <CardContent className="p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-soft">{label}</p>
        <p className="mt-2 text-2xl font-semibold text-ink">{value ?? "—"}</p>
        {sub ? <p className="text-xs text-muted-soft">{sub}</p> : null}
      </CardContent>
    </Card>
  );
}
