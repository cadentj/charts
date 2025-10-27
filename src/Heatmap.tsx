import React, { useEffect, useRef } from "react";

interface HeatmapProps {
  /**
   * NxM array of numbers representing the heatmap data
   * Each sub-array represents a row
   */
  data: number[][];

  /**
   * Optional labels for the x-axis (columns)
   */
  xLabels?: string[];

  /**
   * Optional labels for the y-axis (rows)
   */
  yLabels?: string[];

  /**
   * Optional width (defaults to 100% of container)
   */
  width?: number;

  /**
   * Optional height (defaults to 100% of container)
   */
  height?: number;
}

const Heatmap: React.FC<HeatmapProps> = ({
  data,
  xLabels,
  yLabels,
  width,
  height,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle responsive sizing
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();

      const canvasWidth = width || rect.width;
      const canvasHeight = height || rect.height;

      canvas.width = canvasWidth * dpr;
      canvas.height = canvasHeight * dpr;
      canvas.style.width = `${canvasWidth}px`;
      canvas.style.height = `${canvasHeight}px`;

      ctx.scale(dpr, dpr);

      drawHeatmap(ctx, canvasWidth, canvasHeight);
    };

    const drawHeatmap = (
      ctx: CanvasRenderingContext2D,
      canvasWidth: number,
      canvasHeight: number
    ) => {
      const rows = data.length;
      if (rows === 0) return;

      const cols = data[0].length;
      if (cols === 0) return;

      // Calculate margins for labels
      const leftMargin = yLabels ? 80 : 10;
      const rightMargin = 10;
      const topMargin = 10;
      const bottomMargin = xLabels ? 40 : 10;

      const plotWidth = canvasWidth - leftMargin - rightMargin;
      const plotHeight = canvasHeight - topMargin - bottomMargin;

      const cellWidth = plotWidth / cols;
      const cellHeight = plotHeight / rows;

      // Find min and max values for normalization
      let minValue = Infinity;
      let maxValue = -Infinity;

      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const value = data[i][j];
          if (value < minValue) minValue = value;
          if (value > maxValue) maxValue = value;
        }
      }

      // Handle edge case where all values are the same
      const range = maxValue - minValue || 1;

      // Draw cells
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const value = data[i][j];
          const normalized = (value - minValue) / range;

          // White to blue color scheme
          const blue = Math.round(255 * normalized);
          const redGreen = Math.round(255 * (1 - normalized));

          ctx.fillStyle = `rgb(${redGreen}, ${redGreen}, 255)`;

          const x = leftMargin + j * cellWidth;
          const y = topMargin + i * cellHeight;

          ctx.fillRect(x, y, cellWidth, cellHeight);

          // Draw cell borders
          ctx.strokeStyle = "#e0e0e0";
          ctx.lineWidth = 0.5;
          ctx.strokeRect(x, y, cellWidth, cellHeight);
        }
      }

      // Draw y-axis labels
      if (yLabels) {
        ctx.fillStyle = "#333";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";

        for (let i = 0; i < rows && i < yLabels.length; i++) {
          const y = topMargin + i * cellHeight + cellHeight / 2;
          ctx.fillText(yLabels[i], leftMargin - 10, y);
        }
      }

      // Draw x-axis labels
      if (xLabels) {
        ctx.fillStyle = "#333";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        for (let j = 0; j < cols && j < xLabels.length; j++) {
          const x = leftMargin + j * cellWidth + cellWidth / 2;
          ctx.fillText(xLabels[j], x, canvasHeight - bottomMargin + 10);
        }
      }
    };

    resizeCanvas();

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
    };
  }, [data, xLabels, yLabels, width, height]);

  return (
    <div
      ref={containerRef}
      style={{
        width: width ? `${width}px` : "100%",
        height: height ? `${height}px` : "100%",
      }}
    >
      <canvas ref={canvasRef} />
    </div>
  );
};

export { Heatmap };
