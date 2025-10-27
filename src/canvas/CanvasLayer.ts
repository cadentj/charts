import { LayerConfig, RenderContext, RenderFunction } from "./types";

/**
 * Base class for a canvas layer
 * Handles dirty flag tracking and rendering lifecycle
 */
export class CanvasLayer {
  public id: string;
  public zIndex: number;
  public alpha: number;
  public visible: boolean;

  protected canvas: HTMLCanvasElement;
  protected ctx: CanvasRenderingContext2D;
  protected isDirty: boolean = true;
  protected renderFn?: RenderFunction;

  constructor(config: LayerConfig) {
    this.id = config.id;
    this.zIndex = config.zIndex ?? 0;
    this.alpha = config.alpha ?? 1;
    this.visible = config.visible ?? true;

    // Create canvas element
    this.canvas = document.createElement("canvas");
    this.canvas.style.position = "absolute";
    this.canvas.style.left = "0";
    this.canvas.style.top = "0";
    this.canvas.style.pointerEvents = "none";

    const ctx = this.canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      throw new Error("Failed to get 2d context for canvas layer");
    }
    this.ctx = ctx;

    this.updateZIndex();
    this.updateAlpha();
    this.updateVisibility();
  }

  /**
   * Set the render function for this layer
   */
  public setRenderFunction(fn: RenderFunction): void {
    this.renderFn = fn;
    this.markDirty();
  }

  /**
   * Mark this layer as needing a redraw
   */
  public markDirty(): void {
    this.isDirty = true;
  }

  /**
   * Check if this layer needs to be redrawn
   */
  public checkDirty(): boolean {
    return this.isDirty;
  }

  /**
   * Clear the dirty flag
   */
  public clearDirty(): void {
    this.isDirty = false;
  }

  /**
   * Resize the canvas
   */
  public resize(width: number, height: number, dpr: number = 1): void {
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.scale(dpr, dpr);
    this.markDirty();
  }

  /**
   * Clear the canvas
   */
  public clear(): void {
    const width = this.canvas.width;
    const height = this.canvas.height;
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, width, height);
    this.ctx.restore();
  }

  /**
   * Render this layer
   */
  public render(timestamp: number = 0): void {
    if (!this.visible || !this.isDirty) {
      return;
    }

    if (this.renderFn) {
      const dpr = window.devicePixelRatio || 1;
      const width = this.canvas.width / dpr;
      const height = this.canvas.height / dpr;

      const context: RenderContext = {
        ctx: this.ctx,
        width,
        height,
        dpr,
        timestamp,
      };

      this.clear();
      this.renderFn(context);
    }

    this.clearDirty();
  }

  /**
   * Get the canvas element
   */
  public getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  /**
   * Get the 2d context
   */
  public getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  /**
   * Set the z-index
   */
  public setZIndex(zIndex: number): void {
    this.zIndex = zIndex;
    this.updateZIndex();
  }

  /**
   * Set the alpha/opacity
   */
  public setAlpha(alpha: number): void {
    this.alpha = Math.max(0, Math.min(1, alpha));
    this.updateAlpha();
  }

  /**
   * Set visibility
   */
  public setVisible(visible: boolean): void {
    this.visible = visible;
    this.updateVisibility();
  }

  /**
   * Destroy this layer and clean up resources
   */
  public destroy(): void {
    this.canvas.remove();
  }

  private updateZIndex(): void {
    this.canvas.style.zIndex = this.zIndex.toString();
  }

  private updateAlpha(): void {
    this.canvas.style.opacity = this.alpha.toString();
  }

  private updateVisibility(): void {
    this.canvas.style.display = this.visible ? "block" : "none";
  }
}
