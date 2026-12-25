import { useCallback, useEffect, useState } from 'react';
import { loadTransportData, fetchPage, createRecord } from './transportApi';

// Starts with the sample data from config.js, then swaps in API data.
export default function useTransportData(type, sample) {
  const [data, setData] = useState(sample);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    loadTransportData(type, sample)
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result.data);
        setFailed(result.failed);
        setLoading(false);
      });
    return () => controller.abort();
  }, [type, sample, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  // Saves to the API, then refreshes only that page, with no browser reload.
  const addRecord = useCallback(async (page, values) => {
    await createRecord(type, page, values);
    const rows = await fetchPage(type, page);
    setData((d) => ({ ...d, [page]: rows }));
  }, [type]);

  // Reloads one page, for example after a crew member is added.
  const refreshPage = useCallback(async (page) => {
    try {
      // console.log(type)
      const rows = await fetchPage(type, page);
      setData((d) => ({ ...d, [page]: rows }));
    } catch (err) {
      console.error('Could not refresh', page, err);
    }
  }, [type]);
  // console.log(data)

  return { data, setData, loading, failed, reload, addRecord, refreshPage };
}