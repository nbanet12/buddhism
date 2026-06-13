import { useEffect, useState } from 'react';
import { fallbackLeadershipPayload, fetchPublicLeadership, type LeadershipPayload } from '../lib/leadership-api';

export function useLeadership() {
  const [data, setData] = useState<LeadershipPayload>(fallbackLeadershipPayload);
  const [loading, setLoading] = useState(true);
  const [fromServer, setFromServer] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchPublicLeadership()
      .then((payload) => {
        if (!cancelled && payload.groups.length > 0) {
          setData(payload);
          setFromServer(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setData(fallbackLeadershipPayload());
          setFromServer(false);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, fromServer };
}
