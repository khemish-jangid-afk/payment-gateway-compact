import { useCallback, useEffect, useRef, useState } from "react";

// Keep fetcher at module scope so its reference remains stable.
export default function useAsync(fetcher, { refreshInterval = 0 } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const inFlight = useRef(false);

  const refresh = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      setData(await fetcher());
    } catch (requestError) {
      setError(requestError);
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, [fetcher]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!refreshInterval) return undefined;
    const timer = window.setInterval(refresh, refreshInterval);
    return () => window.clearInterval(timer);
  }, [refresh, refreshInterval]);

  return { data, setData, loading, error, refresh };
}
