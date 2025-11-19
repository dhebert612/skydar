/**
 * Adjusts positions of planets to prevent visual overlap on the canvas.
 *
 * When planets are too close (within 18px), this function slightly shifts
 * their (x, y) coordinates using a deterministic golden-angle–based offset.
 *
 * This makes labels and dots more readable in dense clusters.
 *
 * @function adjustPositions
 *
 * @param {Array<{x: number, y: number, name: string}>} planets
 *   Array of planet objects containing at least x and y coordinates.
 *
 * @returns {Array<object>}
 *   A new array where each planet has potentially adjusted x/y values
 *   to avoid overlapping with previously placed planets.
 *
 * @example
 * const adjusted = adjustPositions(planets);
 * // → [{ name: "Mars", x: 120, y: 240 }, ...]
 */
export function adjustPositions(planets) {
  if (!Array.isArray(planets) || planets.length === 0) return [];

  const adjusted = [];

  for (let i = 0; i < planets.length; i++) {
    const planet = planets[i];

    // Convert coordinates to numbers
    let px = Number(planet.x);
    let py = Number(planet.y);

    // Prevent collisions with already-placed planets
    for (const placed of adjusted) {
      const dx = px - placed.x;
      const dy = py - placed.y;
      const dist = Math.hypot(dx, dy);

      // If too close, push position outward
      if (dist < 18) {
        const angle = (i * 137.508) % (2 * Math.PI); 
        px += Math.cos(angle) * 15;
        py += Math.sin(angle) * 15;
      }
    }

    // Save new adjusted position
    adjusted.push({ ...planet, x: px, y: py });
  }

  return adjusted;
}