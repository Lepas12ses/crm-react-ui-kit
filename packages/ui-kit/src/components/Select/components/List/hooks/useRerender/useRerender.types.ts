/**
 * Result of the `useRerender` hook.
 */
export interface UseRerenderResult {
  /**
   * Changes on every rerender request, used as an effect dependency.
   */
  revision: number;
  /**
   * Requests a rerender, even if no other state has changed.
   */
  rerender: () => void;
}
