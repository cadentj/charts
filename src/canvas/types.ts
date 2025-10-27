/**
 * Core types and interfaces for the canvas rendering system
 */

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface LayerConfig {
  id: string;
  zIndex?: number;
  alpha?: number;
  visible?: boolean;
}

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
  timestamp: number;
}

export type RenderFunction = (context: RenderContext) => void;