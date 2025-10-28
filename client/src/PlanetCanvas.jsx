import React, { useRef, useState } from "react";

export default function PlanetCanvas({ lat, lon }) {
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function loadPlanets() {
    setLoading(true);
    setError(null);

    const fetchWithCoords = async (latitude, longitude) => {
      const res = await fetch(`/api/v1/planets/visible?lat=${latitude}&lon=${longitude}`);
      if (!res.ok) throw new Error("Failed to load planets");
      const data = await res.json();
      drawPlanets(data.planets);
    };

    const latNum = Number(lat);
    const lonNum = Number(lon);
    if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
      setError("Coordinates missing. Pick a point on the map first.");
      setLoading(false);
      return;
    }

    try {
      await fetchWithCoords(latNum, lonNum);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toCssColor(colour, fallback = "rgba(255,210,127,1)") {
    if (!Array.isArray(colour) || colour.length < 3) return fallback;
    const [r, g, b, a = 1] = colour;
    const R = Math.round(r * 255);
    const G = Math.round(g * 255);
    const B = Math.round(b * 255);
    return `rgba(${R}, ${G}, ${B}, ${a})`;
  }

  // SOURCE: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API
  function drawPlanets(planets) {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);

    // Draw sky dome outline
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy) - 10;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw planets
    for (const p of planets) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = toCssColor(p.colour);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "12px sans-serif";
      ctx.fillText(p.name, p.x + 8, p.y);
    }
  }

  return (
    <div id="planet-container">
      <h2 id="planet-title">Visible Planets Above You</h2>
      <button
        id="planet-button"
        onClick={loadPlanets}
        disabled={loading}
      >
        {loading ? "Loading..." : "Show Visible Planets"}
      </button>
      {error && <p className="planet-error">{error}</p>}
      <canvas
        ref={canvasRef}
        id="planet-canvas"
        width={500}
        height={500}
        aria-label="Sky dome"
      />
    </div>
  );
}
