import { useMemo } from "react";

/**
 * @template T
 * @param {T[]} items
 * @param {string} groupKey — "none" | custom key matching definitions
 * @param {{ id: string; label: string; filter: (item: T) => boolean }[]} groupDefinitions
 */
export function useGroupBy(items, groupKey, groupDefinitions) {
  const grouped = useMemo(() => {
    const list = items || [];
    if (!groupKey || groupKey === "none") {
      return { All: list };
    }

    const buckets = {};
    for (const def of groupDefinitions) {
      buckets[def.label] = list.filter(def.filter);
    }
    return buckets;
  }, [items, groupKey, groupDefinitions]);

  return { grouped };
}
