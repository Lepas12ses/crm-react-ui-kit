import { useCallback, useEffect, useRef } from 'react';

import type {
  UseFrameThrottleOptions,
  UseFrameThrottleResult,
} from './useFrameThrottle.types';

/**
 * Calls of the returned function within one frame run the callback once,
 * on the next animation frame. A pending frame is cancelled on unmount.
 */
export const useFrameThrottle = (
  options: UseFrameThrottleOptions
): UseFrameThrottleResult => {
  const { callback } = options;

  const callbackRef = useRef(callback);
  const frameRef = useRef(0);

  callbackRef.current = callback;

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const throttledCallback = useCallback(() => {
    if (frameRef.current) {
      return;
    }

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      callbackRef.current();
    });
  }, []);

  return { throttledCallback };
};
