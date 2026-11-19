import type {
  CollisionRect,
  GetCollisionRectOptions,
} from './getCollisionRect.types';

/**
 * Intersects the viewport with the visible area of every boundary element.
 * The visible area excludes the borders and the horizontal scrollbar,
 * the content is clipped inside them.
 */
export const getCollisionRect = (
  options: GetCollisionRectOptions
): CollisionRect => {
  const { boundary = [] } = options;

  const elements = (Array.isArray(boundary) ? boundary : [boundary]).filter(
    (element): element is Element => element !== null
  );

  return elements.reduce<CollisionRect>(
    (rect, element) => {
      const top = element.getBoundingClientRect().top + element.clientTop;

      return {
        top: Math.max(rect.top, top),
        bottom: Math.min(rect.bottom, top + element.clientHeight),
      };
    },
    { top: 0, bottom: window.innerHeight }
  );
};
