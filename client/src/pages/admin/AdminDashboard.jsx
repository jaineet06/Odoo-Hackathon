import { useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DollarSign,
  Map,
  MessageCircle,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { formatMoney } from "@/lib/utils.js";
import { CATEGORY_LABEL } from "@/lib/communityTheme.js";
import { AppImage } from "@/components/common/AppImage.jsx";

const POST_CAT_COLORS = {
  TIP: "#2d6a4f",
  QUESTION: "#f59e0b",
  ITINERARY: "#6366f1",
  GUIDE: "#e76f51",
  EXPERIENCE: "#8b5cf6",
};

export default function AdminDashboard() {
  const fetchStats = useCallback(() => unwrap(api.get("/admin/stats")), []);
  const fetchUsers = useCallback(() => unwrap(api.get("/admin/users")), []);
  const { data: stats, loading: statsLoading } = useFetch(fetchStats, []);
  const { data: users, loading: usersLoading } = useFetch(fetchUsers, []);

  const tripsAvg = useMemo(() => {
    const rows = stats?.tripsPerDay || [];
    if (!rows.length) return 0;
    const sum = rows.reduce((a, r) => a + r.count, 0);
    return sum / rows.length;
  }, [stats]);

  const heatGrid = useMemo(() => {
    const h = stats?.heatmap || [];
    const grid = [];
    for (let d = 0; d < 7; d++) {
      const row = [];
      for (let w = 0; w < 12; w++) {
        row.push(h[w]?.[d] || { date: "", count: 0 });
      }
      grid.push(row);
    }
    return grid;
  }, [stats]);

  const maxHeat = useMemo(() => {
    let m = 1;
    for (const row of heatGrid) {
      for (const c of row) m = Math.max(m, c.count || 0);
    }
    return m;
  }, [heatGrid]);

  const recentUsers = useMemo(() => (users || []).slice(0, 12), [users]);

  if ((statsLoading && !stats) || (usersLoading && !users)) {
    return (
      <div className="space-y-4 p-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  const postsPie = (stats?.postsCategoryChart || []).map((r) => ({
    name: CATEGORY_LABEL[r.category] || r.category,
    value: r.count,
    key: r.category,
  }));

  const userLineData = stats?.usersJoinedPerDay || [];

  return (
    <div className="page-enter space-y-10 p-6 md:p-8">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-[32px] font-semibold text-[#1a1a2e]">Admin Dashboard</h1>
          <p className="text-sm text-stone-500">Platform overview and activity</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="md">
            <Link to="/admin/users">Users</Link>
          </Button>
          <Button asChild variant="soft" size="md">
            <Link to="/admin/posts">Posts</Link>
          </Button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total users" value={stats?.totalUsers} color="indigo" />
        <StatCard icon={Map} label="Total trips" value={stats?.totalTrips} color="green" />
        <StatCard icon={MessageCircle} label="Community posts" value={stats?.totalPosts} color="amber" />
        <StatCard
          icon={DollarSign}
          label="Platform revenue (est.)"
          value={formatMoney(stats?.totalRevenue || 0)}
          color="coral"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="font-display text-base font-semibold text-[#1a1a2e]">User registrations</h2>
          <p className="text-xs text-stone-500">New users per day (last 30 days)</p>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={userLineData}>
                <defs>
                  <linearGradient id="adminLineFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 9, fill: "#6b7280" }}
                  interval={4}
                  tickFormatter={(v) => v.slice(5)}
                />
                <YAxis tick={{ fontSize: 10, fill: "#6b7280" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }}
                  formatter={(v) => [`${v} new users`, ""]}
                  labelFormatter={(l) => l}
                />
                <Area type="monotone" dataKey="count" fill="url(#adminLineFill)" stroke="none" />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ r: 2, fill: "#6366f1" }}
                  activeDot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-base font-semibold text-[#1a1a2e]">Trip activity</h2>
          <p className="text-xs text-stone-500">Trips created per day</p>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.tripsPerDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#6b7280" }} interval={4} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 10, fill: "#6b7280" }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }} />
                <ReferenceLine y={tripsAvg} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: "Avg", fill: "#64748b", fontSize: 10 }} />
                <Bar dataKey="count" fill="#2d6a4f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="font-display text-base font-semibold text-[#1a1a2e]">Post categories</h2>
          <p className="text-xs text-stone-500">Community distribution</p>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={postsPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={78} label>
                  {postsPie.map((e) => (
                    <Cell key={e.key} fill={POST_CAT_COLORS[e.key] || "#9ca3af"} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="border-b border-stone-100 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-[#1a1a2e]">Most visited cities</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3 text-right">Stops</th>
                <th className="px-4 py-3">Popularity</th>
              </tr>
            </thead>
            <tbody>
              {(stats?.topCities || []).map((c, i) => (
                <tr key={c.id} className="border-t border-stone-100">
                  <td className="px-4 py-3">
                    <RankBadge rank={i + 1} />
                  </td>
                  <td className="px-4 py-3 font-medium text-[#1a1a2e]">{c.name}</td>
                  <td className="px-4 py-3 text-stone-500">{c.country}</td>
                  <td className="px-4 py-3 text-right font-mono">{c.stopCount}</td>
                  <td className="px-4 py-3">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full bg-[#52b788]"
                        style={{ width: `${Math.min(100, c.popularity || 0)}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card overflow-hidden">
          <div className="border-b border-stone-100 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-[#1a1a2e]">New members</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3 text-right">Trips</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((u) => (
                <tr key={u.id} className="border-t border-stone-100">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <AppImage
                        type="avatar"
                        src={u.avatar || undefined}
                        alt={u.name}
                        className="h-8 w-8 rounded-full object-cover"
                        wrapperClassName="h-8 w-8 rounded-full"
                      />
                      <span className="font-medium text-[#1a1a2e]">{u.name}</span>
                    </div>
                  </td>
                  <td className="max-w-[140px] truncate px-4 py-3 text-stone-500">{u.email}</td>
                  <td className="px-4 py-3 text-right">{u.tripCount}</td>
                  <td className="px-4 py-3 text-xs text-stone-500">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      <span
                        className={`h-2 w-2 rounded-full ${u.suspended ? "bg-red-500" : "bg-green-500"}`}
                      />
                      {u.suspended ? "Suspended" : "Active"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card p-5">
        <h2 className="font-display text-base font-semibold text-[#1a1a2e]">Platform activity</h2>
        <p className="text-xs text-stone-500">Trips + posts per day (12 weeks × 7 days)</p>
        <div className="mt-4 overflow-x-auto">
          <div className="grid w-max grid-cols-12 gap-1">
            {heatGrid.flatMap((row, d) =>
              row.map((cell, w) => {
                const intensity = maxHeat ? cell.count / maxHeat : 0;
                const bg =
                  cell.count === 0
                    ? "bg-white"
                    : intensity < 0.33
                      ? "bg-[#2d6a4f]/20"
                      : intensity < 0.66
                        ? "bg-[#2d6a4f]/60"
                        : "bg-[#2d6a4f]";
                return (
                  <div
                    key={`${d}-${w}`}
                    title={`${cell.date}: ${cell.count} activities`}
                    className={`h-4 w-4 rounded-sm ${bg} border border-stone-100/80`}
                  />
                );
              }),
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const map = {
    indigo: "bg-indigo-50 text-indigo-600",
    green: "bg-green-50 text-[#2d6a4f]",
    amber: "bg-amber-50 text-amber-700",
    coral: "bg-orange-50 text-[#e76f51]",
  };
  return (
    <div className="card p-5">
      <div className={`mb-3 inline-flex rounded-xl p-2 ${map[color]}`}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>
      <p className="text-xs font-medium uppercase tracking-wide text-stone-400">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-[#1a1a2e]">{value ?? "—"}</p>
    </div>
  );
}

function RankBadge({ rank }) {
  if (rank === 1) return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">1</span>;
  if (rank === 2) return <span className="rounded-full bg-stone-200 px-2 py-0.5 text-xs font-bold text-stone-700">2</span>;
  if (rank === 3) return <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-900">3</span>;
  return <span className="text-xs font-mono text-stone-500">{rank}</span>;
}
