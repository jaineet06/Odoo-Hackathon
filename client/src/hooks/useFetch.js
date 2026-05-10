import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
      return result;
    } catch (e) {
      const msg = e.response?.data?.message || e.message || "Request failed";
      setError(msg);
      toast.error(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    refetch().catch(() => {});
  }, [refetch]);

  return { data, loading, error, refetch, setData };
}
