import { useEffect, useState } from 'react';
import api from '../services/api';

const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return undefined;

    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await api.get(url, { signal: controller.signal });
        setData(res.data);
      } catch (err) {
        if (err.name === 'CanceledError') return;
        setError(err.response?.data?.message || err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    load();

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
};

export default useFetch;