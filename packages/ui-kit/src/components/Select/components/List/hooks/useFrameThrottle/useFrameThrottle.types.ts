/**
 * Options for the `useFrameThrottle` hook.
 */
export interface UseFrameThrottleOptions {
  /**
   * Called on the next animation frame after the throttled function.
   */
  callback: () => void;
}

/**
 * Result of the `useFrameThrottle` hook.
 */
export interface UseFrameThrottleResult {
  /**
   * Stable function that calls the callback at most once per animation frame.
   */
  throttledCallback: () => void;
}
