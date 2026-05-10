import { useCallback } from "react";
import { useParams } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader.jsx";
import { BudgetChart } from "@/components/common/BudgetChart.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import { ACTIVITY_TYPE_META } from "@/lib/constants.js";
import api, { unwrap } from "@/lib/api.js";
import { useFetch } from "@/hooks/useFetch.js";
import { formatMoney } from "@/lib/utils.js";

export default function BudgetBreakdown({ embedded }) {
  const { tripId } = useParams();

  const fetchBudget = useCallback(() => unwrap(api.get(`/trips/${tripId}/budget`)), [tripId]);
  const { data: budget, loading } = useFetch(fetchBudget, [tripId]);

  if (loading || !budget) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  const breakdownRows = Object.entries(budget.breakdown || {}).map(([key, val]) => ({
    key,
    label: ACTIVITY_TYPE_META[key]?.label || key,
    amount: val,
  }));

  return (
    <div className="space-y-8">
      {!embedded ? (
        <PageHeader title="Budget breakdown" description="Spend by category and stop — calculated live from your itinerary." />
      ) : null}

      <div className="rounded-[20px] border border-stone-200 bg-gradient-to-r from-brand/10 via-white to-amber-warm/10 p-6 shadow-card">
        <p className="text-xs uppercase tracking-[0.2em] text-brand">Estimated total</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <p className="font-display text-4xl font-bold text-ink">{formatMoney(budget.total)}</p>
          <div className="text-sm text-muted-soft">
            <p>
              Avg / day:{" "}
              <span className="font-semibold text-amber-warm">{formatMoney(budget.avgPerDay)}</span>
            </p>
          </div>
        </div>
      </div>

      {budget.overBudgetDays?.length ? (
        <div className="flex items-start gap-3 rounded-[20px] border border-amber-warm/40 bg-amber-warm/10 px-4 py-3 text-sm text-ink">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-warm" />
          <div>
            <p className="font-semibold">Days above typical spend</p>
            <p className="mt-1 text-xs text-muted-soft">
              These dates exceeded ~135% of your average daily budget:{" "}
              <span className="font-mono">{budget.overBudgetDays.join(", ")}</span>
            </p>
          </div>
        </div>
      ) : null}

      <BudgetChart breakdown={budget.breakdown} byStop={budget.byStop} />

      <div className="overflow-hidden rounded-[20px] border border-stone-200 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase tracking-wide text-muted-soft">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {breakdownRows.map((row) => (
              <tr key={row.key} className="border-t border-stone-100">
                <td className="px-4 py-3 text-ink">{row.label}</td>
                <td className="px-4 py-3 text-right font-medium text-ink">
                  {formatMoney(row.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
