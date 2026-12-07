export const READABLE_ZOOM = 1;
export const OPENING_MAX_ZOOM = 1.5;
export const CANVAS_MIN_ZOOM = 0.2;
export const CANVAS_MAX_ZOOM = 1.8;
export const OVERVIEW_PADDING = 0.08;

const OPENING_PAD = 48;

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PlacedNode {
  position: { x: number; y: number };
  width?: number | null;
  height?: number | null;
  origin?: [number, number];
}

export function boundsOf(nodes: PlacedNode[]): Bounds | null {
  if (!nodes.length) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    const width = node.width ?? 0;
    const height = node.height ?? 0;
    const [originX, originY] = node.origin ?? [0, 0];
    const left = node.position.x - width * originX;
    const top = node.position.y - height * originY;
    minX = Math.min(minX, left);
    minY = Math.min(minY, top);
    maxX = Math.max(maxX, left + width);
    maxY = Math.max(maxY, top + height);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

// 装得下就放大并让整树居中（不超过 OPENING_MAX_ZOOM）。
// 装不下就停在可读缩放、顶对齐；水平对准 anchorX，没有锚点时对准整树中线。
export function openingViewport(bounds: Bounds, viewWidth: number, viewHeight: number, anchorX?: number) {
  if (viewWidth <= 0 || viewHeight <= 0 || bounds.width <= 0 || bounds.height <= 0) {
    return { x: 0, y: 0, zoom: READABLE_ZOOM };
  }
  const innerW = Math.max(viewWidth - OPENING_PAD * 2, 1);
  const innerH = Math.max(viewHeight - OPENING_PAD * 2, 1);
  const fitZoom = Math.min(innerW / bounds.width, innerH / bounds.height);
  const zoom = Math.min(Math.max(fitZoom, READABLE_ZOOM), OPENING_MAX_ZOOM);
  const focusX = fitZoom >= READABLE_ZOOM ? bounds.x + bounds.width / 2 : (anchorX ?? bounds.x + bounds.width / 2);
  const x = viewWidth / 2 - focusX * zoom;
  const y =
    fitZoom >= READABLE_ZOOM
      ? (viewHeight - bounds.height * zoom) / 2 - bounds.y * zoom
      : OPENING_PAD - bounds.y * zoom;
  return { x, y, zoom };
}
