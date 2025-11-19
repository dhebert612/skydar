// Default canvas settings

/**
 * X-coordinate of the canvas center.
 * @type {number}
 */
const cx = 250;

/**
 * Y-coordinate of the canvas center.
 * @type {number}
 */
const cy = 250;

/**
 * Maximum radius used for mapping altitude to canvas distance.
 * @type {number}
 */
const radius = 200;

/**
 * Converts degrees to radians.
 *
 * @param {number} deg - Angle in degrees.
 * @returns {number} Angle in radians.
 */
function deg2rad(deg) {
  return deg * Math.PI / 180;
}

/**
 * Converts altitude/azimuth coordinates into 2D canvas polar coordinates.
 *
 * Used for drawing visible planets or stars on a 2D sky map.
 *
 * @function altAzToCanvasPolar
 * @param {{altDeg: number, azDeg: number}} param0
 *   altDeg — Altitude angle (0–90)  
 *   azDeg  — Azimuth angle (0–360)
 *
 * @returns {{x: string, y: string}}
 *   x — X-coordinate on canvas (string with 2 decimal places)  
 *   y — Y-coordinate on canvas (string with 2 decimal places)
 *
 * @example
 * altAzToCanvasPolar({ altDeg: 45, azDeg: 180 });
 * // → { x: "250.00", y: "50.00" }
 */
export function altAzToCanvasPolar({ altDeg, azDeg }) {
  const alt = Math.max(0, Math.min(90, altDeg));
  const r = (90 - alt) / 90 * radius;
  const theta = deg2rad(azDeg) - Math.PI / 2;

  const x = (cx + r * Math.cos(theta)).toFixed(2);
  const y = (cy + r * Math.sin(theta)).toFixed(2);

  return { x, y };
}
