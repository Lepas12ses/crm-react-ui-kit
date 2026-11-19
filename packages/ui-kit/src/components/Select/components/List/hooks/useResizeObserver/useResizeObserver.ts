import { useEffect, useRef } from 'react';

import type { UseResizeObserverOptions } from './useResizeObserver.types';

/**
 * Calls `onResize` when any of the targets changes its size.
 * Does nothing in browsers without ResizeObserver.
 */
export const useResizeObserver = (options: UseResizeObserverOptions) => {
  const { targets, onResize } = options;

  const observerRef = useRef<ResizeObserver | null>(null);
  /**
   * Elements the observer is subscribed to, compared with the targets after
   * every render.
   */
  const observedRef = useRef<Element[]>([]);

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(() => onResize());

    observerRef.current = observer;

    return () => {
      observer.disconnect();
      observerRef.current = null;
      observedRef.current = [];
    };
  }, [onResize]);

  /**
   * Runs after every render: a target may mount or unmount without any
   * change of the hook inputs, e.g. the list rendered only while open.
   */
  useEffect(() => {
    const observer = observerRef.current;

    if (!observer) {
      return;
    }

    const elements = targets
      .map((target) => target.current)
      .filter((element): element is Element => element !== null);
    const observed = observedRef.current;

    observed
      .filter((element) => !elements.includes(element))
      .forEach((element) => observer.unobserve(element));

    elements
      .filter((element) => !observed.includes(element))
      .forEach((element) => observer.observe(element));

    observedRef.current = elements;
  });
};
