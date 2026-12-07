import { boundsOf, OPENING_MAX_ZOOM, openingViewport, READABLE_ZOOM } from '../src/lib/viewport';

describe('openingViewport', () => {
  it('keeps a readable zoom and aligns the top when the tree is wider than the screen', () => {
    const bounds = { x: 32, y: 32, width: 3000, height: 800 };
    const view = openingViewport(bounds, 1200, 800);
    expect(view.zoom).toBe(READABLE_ZOOM);
    expect(view.y + bounds.y * view.zoom).toBeLessThan(80);
    expect(view.x + (bounds.x + bounds.width / 2) * view.zoom).toBeCloseTo(600);
  });

  it('centers the given anchor horizontally when the tree is wider than the screen', () => {
    const bounds = { x: 32, y: 32, width: 3000, height: 800 };
    const anchorX = 480;
    const view = openingViewport(bounds, 1200, 800, anchorX);
    expect(view.zoom).toBe(READABLE_ZOOM);
    expect(view.x + anchorX * view.zoom).toBeCloseTo(600);
    expect(view.y + bounds.y * view.zoom).toBeLessThan(80);
  });

  it('scales a small tree up to the opening cap and centers it', () => {
    const bounds = { x: 32, y: 32, width: 200, height: 80 };
    const view = openingViewport(bounds, 1200, 800);
    expect(view.zoom).toBe(OPENING_MAX_ZOOM);
    expect(view.x + (bounds.x + bounds.width / 2) * view.zoom).toBeCloseTo(600);
    expect(view.y + (bounds.y + bounds.height / 2) * view.zoom).toBeCloseTo(400);
  });

  it('measures a centered fold node from its top-left', () => {
    const bounds = boundsOf([
      { position: { x: 10, y: 20 }, width: 144, height: 56 },
      { position: { x: 80, y: 90 }, width: 22, height: 22, origin: [0.5, 0.5] },
    ]);
    expect(bounds).toEqual({ x: 10, y: 20, width: 144, height: 81 });
  });
});
