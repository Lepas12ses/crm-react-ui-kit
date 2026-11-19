import { getCollisionRect } from './getCollisionRect';

const createBoundary = (top: number, clientHeight: number, clientTop = 0) => {
  const element = document.createElement('div');

  element.getBoundingClientRect = () => ({
    top,
    bottom: top + clientHeight + clientTop * 2,
    height: clientHeight + clientTop * 2,
    left: 0,
    right: 0,
    width: 0,
    x: 0,
    y: top,
    toJSON: () => ({}),
  });

  Object.defineProperty(element, 'clientTop', { value: clientTop });
  Object.defineProperty(element, 'clientHeight', { value: clientHeight });

  return element;
};

describe('getCollisionRect', () => {
  const originalInnerHeight = window.innerHeight;

  beforeEach(() => {
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: 500,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      value: originalInnerHeight,
    });
  });

  it('should return the viewport without a boundary', () => {
    expect(getCollisionRect({})).toEqual({ top: 0, bottom: 500 });
  });

  it('should skip null boundaries', () => {
    expect(getCollisionRect({ boundary: [null] })).toEqual({
      top: 0,
      bottom: 500,
    });
  });

  it('should intersect the viewport with the boundary inside its borders', () => {
    expect(getCollisionRect({ boundary: createBoundary(100, 200, 1) })).toEqual(
      { top: 101, bottom: 301 }
    );
  });

  it('should keep the viewport edge when the boundary sticks out of it', () => {
    expect(getCollisionRect({ boundary: createBoundary(-50, 700) })).toEqual({
      top: 0,
      bottom: 500,
    });
  });

  it('should intersect all the boundaries', () => {
    expect(
      getCollisionRect({
        boundary: [createBoundary(100, 300), createBoundary(50, 200)],
      })
    ).toEqual({ top: 100, bottom: 250 });
  });
});
