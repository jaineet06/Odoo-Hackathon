import { Button } from "@/components/ui/button.jsx";
import { cn } from "@/lib/utils.js";

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction, className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-white px-8 py-16 text-center shadow-card transition-all duration-300 hover:border-brand/40",
        className,
      )}
    >
      {Icon ? (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <Icon className="h-7 w-7" />
        </div>
      ) : null}
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-sm text-muted-soft">{description}</p> : null}
      {actionLabel && onAction ? (
        <Button type="button" variant="primary" size="md" className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
