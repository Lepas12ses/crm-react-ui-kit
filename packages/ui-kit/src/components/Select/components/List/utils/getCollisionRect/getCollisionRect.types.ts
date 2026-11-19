/**
 * Elements the list has to fit in besides the viewport, like Radix
 * `collisionBoundary`.
 */
export type CollisionBoundary = Element | null | Array<Element | null>;

/**
 * Options for `getCollisionRect`.
 */
export interface GetCollisionRectOptions {
  /**
   * Elements the list has to fit in besides the viewport.
   */
  boundary?: CollisionBoundary;
}

/**
 * Vertical bounds of the area the list has to fit in, in viewport coordinates.
 */
export interface CollisionRect {
  /**
   * Top edge of the area.
   */
  top: number;
  /**
   * Bottom edge of the area.
   */
  bottom: number;
}
