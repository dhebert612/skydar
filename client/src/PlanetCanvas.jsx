import React, { useRef, useState, useEffect } from "react";
/* eslint-disable no-unused-vars */

export default function PlanetCanvas({ lat, lon }) {
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [planets, setPlanets] = useState([]);
  const [limitingMag, setLimitingMag] = useState(null);
  const [bortleDescription, setBortleDescription] = useState(null);
  const [bortleLevel, setBortleLevel] = useState(null);
  const [showLightPollution, setShowLightPollution] = useState(false);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [hasUserSelectedPoint, setHasUserSelectedPoint] = useState(false);

  useEffect(() => {
    if (lat == null || lon == null) return;

    if (hasLoadedOnce && !(lat === 45.5017 && lon === -73.5673)) {
      setHasUserSelectedPoint(true);
    }

    setShowLightPollution(false);
    setLimitingMag(null);
    setBortleDescription(null);
    setBortleLevel(null);
  }, [lat, lon, hasLoadedOnce]);

  useEffect(() => {
    if (lat == null || lon == null) return;
    if (!hasLoadedOnce) {
      loadPlanets(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon, hasLoadedOnce]);

  async function loadPlanets(withPollution = false) {
    setLoading(true);
    setError(null);

    const latNum = Number(lat);
    const lonNum = Number(lon);
    if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
      setError("Coordinates missing. Pick a point on the map first.");
      setLoading(false);
      return;
    }

    try {
      const planetRes = await fetch(`/api/v1/planets/visible?lat=${latNum}&lon=${lonNum}`);
      if (!planetRes.ok) throw new Error("Failed to load planets");
      const planetData = await planetRes.json();
      const planetsList = planetData.planets || [];

      let lm = null;
      let description = null;
      let bortleCode = null;

      if (withPollution) {
        const pollutionRes = await fetch(`/api/v1/lightpollution?lat=${latNum}&lon=${lonNum}`);
        if (pollutionRes.status === 404) {
          setError("No light pollution data recorded for this area yet.");
        } else if (pollutionRes.ok) {
          const pollutionData = await pollutionRes.json();
          lm = pollutionData.limitingMag ?? null;
          description = pollutionData.description ?? null;
          bortleCode = pollutionData.bortle ?? null;
        }
      }

      setLimitingMag(lm);
      setBortleDescription(description);
      setBortleLevel(bortleCode);
      setPlanets(planetsList);
      drawPlanets(planetsList, lm);
      setHasLoadedOnce(true);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Color helper
  function getBortleColor(code) {
    if (!code) return "#a8c9ff";
    const level = parseInt(code.replace(/[^\d]/g, ""), 10); // extract number from "B9"
    if (isNaN(level)) return "#a8c9ff";

    if (level <= 2) return "#4de177"; // green
    if (level <= 4) return "#a2e34b"; // yellow-green
    if (level <= 6) return "#f2c744"; // yellow
    if (level <= 8) return "#ff944d"; // orange
    return "#ff5c5c"; // red
  }

  function toCssColor(colour, opacity = 1, fallback = "rgba(255,210,127,1)") {
    if (!Array.isArray(colour) || colour.length < 3) return fallback;
    const [r, g, b] = colour;
    const R = Math.round(r * 255);
    const G = Math.round(g * 255);
    const B = Math.round(b * 255);
    return `rgba(${R}, ${G}, ${B}, ${opacity})`;
  }

  function drawPlanets(planets, lm) {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy) - 10;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "#555";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!planets.length) {
      ctx.fillStyle = "#ff6b6b";
      ctx.font = "16px sans-serif";
      ctx.fillText("No visible planets.", cx - 80, cy);
      return;
    }

    function adjustPositions(planets) {
      const adjusted = [];

      for (const planet of planets) {
        let { x, y } = planet;

        // Check against previously placed planets
        for (const placed of adjusted) {
          const dx = x - placed.x;
          const dy = y - placed.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 18) {
            // Too close — push it slightly away at a small random angle
            const angle = Math.random() * 2 * Math.PI;
            x += Math.cos(angle) * 15;
            y += Math.sin(angle) * 15;
          }
        }

        adjusted.push({ ...planet, x, y });
      }

      return adjusted;
    }

    const adjustedPlanets = adjustPositions(planets);

    for (const p of adjustedPlanets) {
      const brightnessScore = 10 + (p.absMag ?? 0);
      const visible = lm === null || lm >= brightnessScore;
      const alpha = visible ? 1 : 0.15;

      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = toCssColor(p.colour, alpha);
      ctx.fill();

      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.font = "12px sans-serif";
      ctx.fillText(p.name, p.x + 8, p.y);
    }
  }

  return (
    <div id="planet-container">
      <h2 id="planet-title">Visible Planets Above You</h2>

      <div className="button-row">
        {hasUserSelectedPoint && (
          <button id="planet-button" onClick={() => loadPlanets(false)} disabled={loading}>
            {loading ? "Loading..." : "Show Visible Planets"}
          </button>
        )}

        {hasLoadedOnce && (
          <label className="toggle-inline">
            <input
              type="checkbox"
              checked={showLightPollution}
              onChange={async () => {
                const next = !showLightPollution;
                setShowLightPollution(next);
                await loadPlanets(next);
              }}
            />
            Apply Light Pollution
          </label>
        )}
      </div>

      <div className={`pollution-info ${limitingMag !== null ? "show" : ""}`}>
        {limitingMag !== null ? (
          <>
            <p>
              <strong>Limiting Magnitude:</strong> {limitingMag}
            </p>
            <p style={{ color: getBortleColor(bortleLevel) }}>
              <strong>Sky Quality:</strong> {bortleDescription ?? "No data for this area."}
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>Limiting Magnitude:</strong> --
            </p>
            <p>
              <strong>Sky Quality:</strong> --
            </p>
          </>
        )}
      </div>

      {error && <p className="planet-error">{error}</p>}

      <canvas
        ref={canvasRef}
        id="planet-canvas"
        width={500}
        height={500}
        aria-label="Sky dome"
        data-bortle={bortleLevel || ""}
      />
    </div>
  );
}
