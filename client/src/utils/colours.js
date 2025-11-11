export function getBortleColor(code) {
  if (!code) return "#a8c9ff";
  const level = parseInt(code.replace(/[^\d]/g, ""), 10);
  if (isNaN(level)) return "#a8c9ff";
  if (level <= 2) return "#4de177";
  if (level <= 4) return "#a2e34b";
  if (level <= 6) return "#f2c744";
  if (level <= 8) return "#ff944d";
  return "#ff5c5c";
}

export function toCssColor(colour, opacity = 1, fallback = "rgba(255,210,127,1)") {
  if (!Array.isArray(colour) || colour.length < 3) return fallback;
  const [r, g, b] = colour;
  const R = Math.round(r * 255);
  const G = Math.round(g * 255);
  const B = Math.round(b * 255);
  return `rgba(${R}, ${G}, ${B}, ${opacity})`;
}