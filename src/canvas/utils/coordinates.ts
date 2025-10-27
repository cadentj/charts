import { Point, Bounds } from "../types";

/**
 * Get mouse/touch coordinates relative to a canvas element
 */
export function getCanvasCoordinates(
  event: MouseEvent | TouchEvent,
  canvas: HTMLCanvasElement
): Point {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  let clientX: number;
  let clientY: number;

  if (event instanceof MouseEvent) {
    clientX = event.clientX;
    clientY = event.clientY;
  } else {
    const touch = event.touches[0] || event.changedTouches[0];
    clientX = touch.clientX;
    clientY = touch.clientY;
  }

  return {
    x: (clientX - rect.left) * dpr,
    y: (clientY - rect.top) * dpr,
  };
}

/**
 * Get coordinates relative to canvas display size (not pixel size)
 */
export function getCanvasDisplayCoordinates(
  event: MouseEvent | TouchEvent,
  canvas: HTMLCanvasElement
): Point {
  const rect = canvas.getBoundingClientRect();

  let clientX: number;
  let clientY: number;

  if (event instanceof MouseEvent) {
    clientX = event.clientX;
    clientY = event.clientY;
  } else {
    const touch = event.touches[0] || event.changedTouches[0];
    clientX = touch.clientX;
    clientY = touch.clientY;
  }

  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
  };
}

/**
 * Check if a point is inside a rectangular bounds
 */
export function pointInBounds(point: Point, bounds: Bounds): boolean {
  return (
    point.x >= bounds.x &&
    point.x <= bounds.x + bounds.width &&
    point.y >= bounds.y &&
    point.y <= bounds.y + bounds.height
  );
}

/**
 * Check if a point is inside a circle
 */
export function pointInCircle(
  point: Point,
  center: Point,
  radius: number
): boolean {
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return dx * dx + dy * dy <= radius * radius;
}

/**
 * Calculate distance between two points
 */
export function distance(p1: Point, p2: Point): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Map a point from one coordinate space to another
 */
export function mapPoint(
  point: Point,
  fromBounds: Bounds,
  toBounds: Bounds
): Point {
  const xRatio = (point.x - fromBounds.x) / fromBounds.width;
  const yRatio = (point.y - fromBounds.y) / fromBounds.height;

  return {
    x: toBounds.x + xRatio * toBounds.width,
    y: toBounds.y + yRatio * toBounds.height,
  };
}

/**
 * Convert pixel coordinates to data coordinates
 * Useful for mapping mouse position to chart data space
 */
export function pixelToData(
  pixelPoint: Point,
  plotBounds: Bounds,
  dataBounds: { xMin: number; xMax: number; yMin: number; yMax: number }
): Point {
  const xRatio = (pixelPoint.x - plotBounds.x) / plotBounds.width;
  const yRatio = (pixelPoint.y - plotBounds.y) / plotBounds.height;

  return {
    x: dataBounds.xMin + xRatio * (dataBounds.xMax - dataBounds.xMin),
    y: dataBounds.yMin + (1 - yRatio) * (dataBounds.yMax - dataBounds.yMin), // Flip Y axis
  };
}

/**
 * Convert data coordinates to pixel coordinates
 */
export function dataToPixel(
  dataPoint: Point,
  plotBounds: Bounds,
  dataBounds: { xMin: number; xMax: number; yMin: number; yMax: number }
): Point {
  const xRatio =
    (dataPoint.x - dataBounds.xMin) / (dataBounds.xMax - dataBounds.xMin);
  const yRatio =
    (dataPoint.y - dataBounds.yMin) / (dataBounds.yMax - dataBounds.yMin);

  return {
    x: plotBounds.x + xRatio * plotBounds.width,
    y: plotBounds.y + (1 - yRatio) * plotBounds.height, // Flip Y axis
  };
}

/**
 * Clamp a point within bounds
 */
export function clampPoint(point: Point, bounds: Bounds): Point {
  return {
    x: Math.max(bounds.x, Math.min(bounds.x + bounds.width, point.x)),
    y: Math.max(bounds.y, Math.min(bounds.y + bounds.height, point.y)),
  };
}
