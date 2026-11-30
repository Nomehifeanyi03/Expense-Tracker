// useFetch.js
// Loads data from the server. It keeps the old data on screen while new data loads,
// and ignores answers that arrive late (for example after the user changed the month).

import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage } from '../lib.js';

export function useFetch(loader, deps) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const latest = useRef(0);

  const run = useCallback(async () => {
    const id = ++latest.current;
    setState(s => ({ ...s, loading: true }));
    try {
      const data = await loader();
      if (id === latest.current) setState({ data, error: '', loading: false });
    } catch (error) {
      if (id === latest.current) setState(s => ({ data: s.data, error: errorMessage(error), loading: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
  }, [run]);

  return { ...state, reload: run };
}
