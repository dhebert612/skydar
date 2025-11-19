/**
 * Returns a CSS color representing a Bortle scale class.
 *
 * Converts a Bortle code such as "B4" or "b7" into a corresponding
 * color used for UI styling. If the code is invalid, a default
 * soft-blue color is returned.
 *
 * @function getBortleColor
 * @param {string} code - Bortle class label (e.g., "B1"–"B9").
 * @returns {string} A hex color string.
 *
 * @example
 * getBortleColor("B3"); // → "#a2e34b"
 */
export function getBortleColor(code) {
  if (!code) return "#a8c9ff";

  // Extract the numeric part from Bortle label
  const level = parseInt(code.replace(/[^\d]/g, ""), 10);
  if (isNaN(level)) return "#a8c9ff";

  if (level <= 2) return "#4de177";
  if (level <= 4) return "#a2e34b";
  if (level <= 6) return "#f2c744";
  if (level <= 8) return "#ff944d";
  return "#ff5c5c";
}

/**
 * Converts an RGBA array (0–1 floats) into a CSS rgba() string.
 *
 * Useful for taking stored planet colors (e.g., `[0.8, 0.6, 0.3, 1]`)
 * and turning them into a browser-compatible color value.
 *
 * @function toCssColor
 * @param {number[]} colour - Array of RGB(A) floats in the range [0,1].
 * @param {number} [opacity=1] - Output alpha value (0–1).
 * @param {string} [fallback="rgba(255,210,127,1)"] - Returned if colour is invalid.
 * @returns {string} A valid CSS rgba() string.
 *
 * @example
 * toCssColor([0.2, 0.5, 0.8], 0.9);
 * // → "rgba(51, 128, 204, 0.9)"
 */
export function toCssColor(colour, opacity = 1, fallback = "rgba(255,210,127,1)") {
  if (!Array.isArray(colour) || colour.length < 3) return fallback;

  const [r, g, b] = colour;
  const R = Math.round(r * 255);
  const G = Math.round(g * 255);
  const B = Math.round(b * 255);

  return `rgba(${R}, ${G}, ${B}, ${opacity})`;
}