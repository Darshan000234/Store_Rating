import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";

export default function useResource(url, version = 0) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    api
      .get(url, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ url, version, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ url, version, error: errorMessage(error) });
      });
    return () => controller.abort();
  }, [url, version]);

  if (!url || result?.url !== url || result.version !== version) return { loading: true };
  return result;
}
