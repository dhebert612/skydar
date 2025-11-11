export function adjustPositions(planets) {
  if (!Array.isArray(planets) || planets.length === 0) return [];
  const adjusted = [];
  for (let i = 0; i < planets.length; i++) {
    const planet = planets[i];
    let px = Number(planet.x);
    let py = Number(planet.y);

    for (const placed of adjusted) {
      const dx = px - placed.x;
      const dy = py - placed.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 18) {
        const angle = (i * 137.508) % (2 * Math.PI);
        px += Math.cos(angle) * 15;
        py += Math.sin(angle) * 15;
      }
    }
    adjusted.push({ ...planet, x: px, y: py });
  }
  return adjusted;
}