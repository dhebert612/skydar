import { toCssColor } from "./colours";

export function drawPlanets(canvas, planetsList, limitingMag, hoveredIdx = null) {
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

  for (let i = 0; i < planetsList.length; i++) {
    const p = planetsList[i];
    const visible = limitingMag == null || (10 + (p.absMag ?? 0)) <= limitingMag;
    const alpha = visible ? 1 : 0.15;
    const px = Number(p.x);
    const py = Number(p.y);

    // dot
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fillStyle = toCssColor(p.colour, alpha);
    ctx.fill();

    // label
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.font = "12px sans-serif";
    ctx.fillText(p.name, px + 8, py - 8);

    // hover ring
    if (i === hoveredIdx) {
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
    }
  }
}