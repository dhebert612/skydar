import { toCssColor } from "./colours";

export function drawPlanets(canvas, planetsList, lm, hoveredIdx = null) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - 10;

  // dome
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

  const adjusted = [];
  for (const planet of planetsList) {
    let px = Number(planet.x);
    let py = Number(planet.y);
    for (const placed of adjusted) {
      const dx = px - placed.x;
      const dy = py - placed.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 18) {
        const angle = Math.random() * 2 * Math.PI;
        px += Math.cos(angle) * 15;
        py += Math.sin(angle) * 15;
      }
    }
    adjusted.push({ ...planet, x: px, y: py });
  }

  for (let i = 0; i < adjusted.length; i++) {
    const p = adjusted[i];
    const brightnessScore = 10 + (p.absMag ?? 0);
    const visible = lm == null || lm >= brightnessScore;
    const alpha = visible ? 1 : 0.15;

    // dot
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = toCssColor(p.colour, alpha);
    ctx.fill();

    // label
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.font = "12px sans-serif";
    ctx.fillText(p.name, p.x + 8, p.y - 8);

    // hover ring
    if (i === hoveredIdx) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }
  }
}