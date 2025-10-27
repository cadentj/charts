import { CanvasLayer } from "./CanvasLayer";
import { LayerConfig } from "./types";

/**
 * Manages multiple stacked canvas layers
 * Handles layer ordering, sizing, and provides a unified API
 */
export class CanvasStack {
  private container: HTMLDivElement;
  private layers: Map<string, CanvasLayer> = new Map();
  private width: number = 0;
  private height: number = 0;
  private dpr: number = 1;
  private resizeObserver?: ResizeObserver;

  constructor(container: HTMLElement) {
    // Create wrapper div for canvas stack
    this.container = document.createElement("div");
    this.container.style.position = "relative";
    this.container.style.width = "100%";
    this.container.style.height = "100%";
    container.appendChild(this.container);

    this.dpr = window.devicePixelRatio || 1;

    // Setup resize observer
    this.setupResizeObserver();
  }

  /**
   * Create and add a new layer
   */
  public createLayer(config: LayerConfig): CanvasLayer {
    if (this.layers.has(config.id)) {
      throw new Error(`Layer with id "${config.id}" already exists`);
    }

    const layer = new CanvasLayer(config);
    this.layers.set(config.id, layer);

    // Add canvas to container
    this.container.appendChild(layer.getCanvas());

    // Resize to current dimensions
    if (this.width > 0 && this.height > 0) {
      layer.resize(this.width, this.height, this.dpr);
    }

    // Sort layers by z-index
    this.sortLayers();

    return layer;
  }

  /**
   * Get a layer by id
   */
  public getLayer(id: string): CanvasLayer | undefined {
    return this.layers.get(id);
  }

  /**
   * Remove a layer
   */
  public removeLayer(id: string): void {
    const layer = this.layers.get(id);
    if (layer) {
      layer.destroy();
      this.layers.delete(id);
    }
  }

  /**
   * Get all layers
   */
  public getLayers(): CanvasLayer[] {
    return Array.from(this.layers.values());
  }

  /**
   * Mark a specific layer as dirty
   */
  public markLayerDirty(id: string): void {
    const layer = this.layers.get(id);
    if (layer) {
      layer.markDirty();
    }
  }

  /**
   * Mark all layers as dirty
   */
  public markAllDirty(): void {
    this.layers.forEach((layer) => layer.markDirty());
  }

  /**
   * Render all dirty layers
   */
  public render(timestamp: number = 0): void {
    this.layers.forEach((layer) => {
      if (layer.checkDirty()) {
        layer.render(timestamp);
      }
    });
  }

  /**
   * Render all layers (regardless of dirty state)
   */
  public renderAll(timestamp: number = 0): void {
    this.layers.forEach((layer) => {
      layer.markDirty();
      layer.render(timestamp);
    });
  }

  /**
   * Clear all layers
   */
  public clearAll(): void {
    this.layers.forEach((layer) => layer.clear());
  }

  /**
   * Get current dimensions
   */
  public getDimensions(): { width: number; height: number; dpr: number } {
    return {
      width: this.width,
      height: this.height,
      dpr: this.dpr,
    };
  }

  /**
   * Manually resize all layers
   */
  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.dpr = window.devicePixelRatio || 1;

    this.layers.forEach((layer) => {
      layer.resize(this.width, this.height, this.dpr);
    });
  }

  /**
   * Get the container element
   */
  public getContainer(): HTMLDivElement {
    return this.container;
  }

  /**
   * Destroy the canvas stack and all layers
   */
  public destroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }

    this.layers.forEach((layer) => layer.destroy());
    this.layers.clear();
    this.container.remove();
  }

  private setupResizeObserver(): void {
    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        this.resize(width, height);
      }
    });

    this.resizeObserver.observe(this.container);
  }

  private sortLayers(): void {
    const sortedLayers = Array.from(this.layers.values()).sort(
      (a, b) => a.zIndex - b.zIndex
    );

    sortedLayers.forEach((layer) => {
      this.container.appendChild(layer.getCanvas());
    });
  }
}
