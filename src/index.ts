export { Heatmap } from "./Heatmap";

// Canvas system
export { CanvasLayer } from "./canvas/CanvasLayer";
export { CanvasStack } from "./canvas/CanvasStack";

// Utilities
export * as coordinates from "./canvas/utils/coordinates";

// Types
export type {
  Bounds,
  Point,
  Size,
  LayerConfig,
  RenderContext,
  RenderFunction,
  DirtyFlagCallback,
} from "./canvas/types";