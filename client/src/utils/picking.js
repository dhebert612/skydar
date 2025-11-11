export function pickPlanetAt(canvas, planets, clientX, clientY, hitRadiusPx = 10) {
  if (!canvas || !planets?.length) return { index: null, dist: Infinity };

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
    if (d2 < bestDist2) { bestDist2 = d2; bestIdx = i; }
  }

  if (bestIdx === null) return { index: null, dist: Infinity };
  const dist = Math.sqrt(bestDist2);
  return { index: bestIdx, dist: dist <= hitRadiusPx ? dist : Infinity };
}
