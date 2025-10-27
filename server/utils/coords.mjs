// Default canvas settings
const CX = 250;
const CY = 250;
const RADIUS = 200;

function deg2rad(deg) {
  return (deg * Math.PI) / 180;
}

export function altAzToCanvasPolar({ altDeg, azDeg }) {
  const alt = Math.max(0, Math.min(90, altDeg));
  const r = ((90 - alt) / 90) * RADIUS;
  const theta = deg2rad(azDeg) - Math.PI / 2;

  const x = (CX + r * Math.cos(theta)).toFixed(2);
  const y = (CY + r * Math.sin(theta)).toFixed(2);

  return { x, y };
}
