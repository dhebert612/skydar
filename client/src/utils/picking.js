/**
 * Determines which planet (if any) the user clicked on inside the canvas.
 *
 * Converts the user's client (mouse/touch) coordinates into canvas space,
 * then finds the closest planet within a hit radius. Used for hover detection
 * and selecting planets on the sky map.
 *
 * @function pickPlanetAt
 *
 * @param {HTMLCanvasElement} canvas
 *   The canvas element being interacted with.
 *
 * @param {Array<{x: number, y: number, name: string}>} planets
 *   Array of planet objects containing at least x and y canvas coordinates.
 *
 * @param {number} clientX
 *   Mouse or touch X-coordinate (from event.clientX).
 *
 * @param {number} clientY
 *   Mouse or touch Y-coordinate (from event.clientY).
 *
 * @param {number} [hitRadiusPx=10]
 *   Maximum pixel distance for a point to count as a "hit".
 *
 * @returns {{ index: number|null, dist: number }}
 *   - index: The index of the closest planet, or null if none was hit  
 *   - dist: The distance to the planet, or Infinity if outside hit radius
 *
 * @example
 * const { index, dist } = pickPlanetAt(canvas, planets, e.clientX, e.clientY);
 * // → index = 2, dist = 5.2
 */
export function pickPlanetAt(canvas, planets, clientX, clientY, hitRadiusPx = 10) {
  if (!canvas || !planets?.length) {
    return { index: null, dist: Infinity };
  }

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;

  let bestIdx = null;
  let bestDist2 = Infinity;

  for (let i = 0; i < planets.length; i++) {
    const p = planets[i];
    const px = Number(p.x);
    const py = Number(p.y);
    if (!Number.isFinite(px) || !Number.isFinite(py)) continue;

    const dx = x - px;
    const dy = y - py;
    const d2 = dx * dx + dy * dy;

    if (d2 < bestDist2) {
      bestDist2 = d2;
      bestIdx = i;
    }
  }

  if (bestIdx === null) {
    return { index: null, dist: Infinity };
  }

  const dist = Math.sqrt(bestDist2);
  return { index: bestIdx, dist: dist <= hitRadiusPx ? dist : Infinity };
}
