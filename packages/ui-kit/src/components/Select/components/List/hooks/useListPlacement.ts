import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { type DropdownListPlacement } from '@ui-kit/components/DropdownList';

import {
  type CollisionBoundary,
  type CollisionRect,
  getCollisionRect,
} from '../utils';

import { useFrameThrottle } from './useFrameThrottle';
import { useRerender } from './useRerender';
import { useResizeObserver } from './useResizeObserver';

export type UseListPlacementOptions = {
  /**
   * Whether the list is currently open. While closed, placement is reset
   * to 'bottom'.
   */
  isOpened?: boolean;
  /**
   * Ref to the rendered list box used to measure its position.
   */
  listRef: RefObject<HTMLElement>;
  /**
   * Ref to the element that gets the focus when the list opens.
   */
  focusRef: RefObject<HTMLElement>;
  /**
   * Elements the list has to fit in besides the viewport.
   */
  collisionBoundary?: CollisionBoundary;
};

/**
 * Resolves the next vertical placement from the current one and the list
 * geometry.
 *
 * - From 'bottom': flips to 'top' only if the list overflows the bottom
 *   of the collision rect.
 * - From 'top': falls back to 'bottom' if it overflows the top or is taller than
 *   the collision rect (doesn't fit above either), otherwise stays 'top'.
 */
const resolveListPlacement = (
  placement: DropdownListPlacement,
  listEl: HTMLElement,
  collisionRect: CollisionRect
): DropdownListPlacement => {
  const { top, bottom, height } = listEl.getBoundingClientRect();
  const overflowsBottom = bottom > collisionRect.bottom;
  const overflowsTop = top < collisionRect.top;
  const tallerThanRect = height > collisionRect.bottom - collisionRect.top;

  if (placement === 'bottom') {
    return overflowsBottom ? 'top' : 'bottom';
  }

  if (overflowsTop || tallerThanRect) {
    return 'bottom';
  }

  return 'top';
};

/**
 * Owns the list placement state and focus-on-open behavior.
 *
 * useLayoutEffect is used instead of useEffect to resolve the list placement
 * and focus it before the browser paints. This prevents a visible flicker
 * where the list briefly appears in the wrong position (e.g. bottom) before
 * jumping to the correct one (e.g. top).
 *
 * On open, the effect may run twice when placement needs to change:
 * 1st run — measures the list via getBoundingClientRect and updates placement state.
 * 2nd run — placement is already correct, so the list gets focused.
 *
 * preferBottomFallbackRef guards against an infinite loop when neither
 * placement fits (e.g. not enough space above or below). When the list in
 * "top" placement resolves back to "bottom", we accept "bottom" as the final
 * placement and skip re-resolving on the next run.
 *
 * While the list is open, scroll, resize and list size changes resolve
 * the placement again from 'bottom', at most once per frame. The list is
 * focused only once per opening: focusing on every update would scroll
 * the page.
 */
export const useListPlacement = ({
  isOpened,
  listRef,
  focusRef,
  collisionBoundary,
}: UseListPlacementOptions): DropdownListPlacement => {
  /**
   * A boundary array passed inline is new on every render,
   * as a dependency it would restart the placement on every render.
   */
  const collisionBoundaryRef = useRef(collisionBoundary);

  collisionBoundaryRef.current = collisionBoundary;

  const preferBottomFallbackRef = useRef(false);
  const isFocusedRef = useRef(false);
  const [placement, setPlacement] = useState<DropdownListPlacement>('bottom');
  const { revision, rerender } = useRerender();

  useLayoutEffect(() => {
    const focusOnce = () => {
      if (!isFocusedRef.current) {
        isFocusedRef.current = true;
        focusRef.current?.focus();
      }
    };

    if (!isOpened) {
      preferBottomFallbackRef.current = false;
      isFocusedRef.current = false;
      setPlacement('bottom');

      return;
    }

    const listEl = listRef.current;

    if (!listEl) {
      return;
    }

    if (preferBottomFallbackRef.current) {
      focusOnce();

      return;
    }

    const nextPlacement = resolveListPlacement(
      placement,
      listEl,
      getCollisionRect({ boundary: collisionBoundaryRef.current })
    );

    if (nextPlacement === placement) {
      focusOnce();

      return;
    }

    if (nextPlacement === 'bottom' && placement === 'top') {
      preferBottomFallbackRef.current = true;
    }

    setPlacement(nextPlacement);
  }, [isOpened, placement, revision, listRef, focusRef]);

  const resetPlacement = () => {
    preferBottomFallbackRef.current = false;
    setPlacement('bottom');
    /**
     * The placement may already be 'bottom',
     * the rerender makes the layout effect measure the list anyway.
     */
    rerender();
  };

  const { throttledCallback: handleChange } = useFrameThrottle({
    callback: resetPlacement,
  });

  useResizeObserver({ targets: [listRef], onResize: handleChange });

  useEffect(() => {
    const listEl = listRef.current;

    if (!isOpened || !listEl) {
      return;
    }

    /**
     * Scrolling inside the list does not move it.
     */
    const handleScroll = (event: Event) => {
      if (event.target instanceof Node && listEl.contains(event.target)) {
        return;
      }

      handleChange();
    };

    /**
     * Capture catches the scroll of any scrollable ancestor,
     * scroll events do not bubble.
     */
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleChange);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleChange);
    };
  }, [isOpened, listRef, handleChange]);

  return placement;
};
