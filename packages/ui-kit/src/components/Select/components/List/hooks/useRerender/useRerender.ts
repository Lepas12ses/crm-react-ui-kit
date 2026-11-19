import { useCallback, useState } from 'react';

import type { UseRerenderResult } from './useRerender.types';

/**
 * A counter, not a toggled flag: two requests batched into one render
 * would turn the flag back to its value and React would skip the render.
 */
export const useRerender = (): UseRerenderResult => {
  const [revision, setRevision] = useState(0);

  const rerender = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  return { revision, rerender };
};
