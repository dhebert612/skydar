import { toCssColor } from "./colours";

/**
 * Draws the planet positions on a 2D canvas sky dome.
 *
 * Each planet is rendered as a point with:
 *  - a colored dot (based on its RGBA colour array)
 *  - a label beside it
 *  - an optional hover ring (if hoveredIdx matches its index)
 *
 * Visibility is influenced by the limiting magnitude (lm):
 *  - If `lm` is provided, planets dimmer than that are drawn at low opacity.
 *
 * @function drawPlanets
 *
 * @param {HTMLCanvasElement} canvas - The canvas element to draw on.
 * @param {Array<object>} planetsList - Array of planet objects containing:
 *   - {number} x - Canvas X coordinate
 *   - {number} y - Canvas Y coordinate
 *   - {string} name - Planet name
 *   - {number} absMag - Absolute magnitude (brightness)
 *   - {number[]} colour - RGBA colour array (0–1 floats)
 * @param {number|null} lm - Limiting magnitude threshold (optional).
 *   If null, all planets are fully visible.
 * @param {number|null} [hoveredIdx=null] - Index of the hovered planet, if any.
 *
 * @returns {void}
 *
 * @example
 * drawPlanets(canvas, planets, 5.5, 2);
 */
export function drawPlanets(canvas, planetsList, lm, hoveredIdx = null) {
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - 10;

  // Draw circular dome outline
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#555";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (!planetsList?.length) {
    ctx.fillStyle = "#ff6b6b";
    ctx.font = "16px sans-serif";
    ctx.fillText("No visible planets.", cx - 80, cy);
    return;
  }

  for (let i = 0; i < planetsList.length; i++) {
    const p = planetsList[i];
    const brightnessScore = 10 + (p.absMag ?? 0);
    const visible = lm == null || lm >= brightnessScore;
    const alpha = visible ? 1 : 0.15;

    // Draw planet dot
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = toCssColor(p.colour, alpha);
    ctx.fill();

    // Draw planet label
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.font = "12px sans-serif";
    ctx.fillText(p.name, p.x + 8, p.y - 8);

    // Draw hover highlight
    if (i === hoveredIdx) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }
  }
}