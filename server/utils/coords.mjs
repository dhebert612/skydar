function deg2rad(deg) {
  return (deg * Math.PI) / 180;
}

export function altAzToCanvasPolar({ altDeg, azDeg }, { cx, cy, radius }) {
  const alt = Math.max(0, Math.min(90, altDeg));
  const r = ((90 - alt) / 90) * radius;
  const theta = deg2rad(azDeg) - Math.PI / 2;

  const x = (cx + r * Math.cos(theta)).toFixed(2);
  const y = (cy + r * Math.sin(theta)).toFixed(2);

  return { x, y };
}
