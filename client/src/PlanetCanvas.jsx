import React, { useRef, useState, useEffect } from "react";
import { fetchVisiblePlanets, fetchLightPollution, fetchPlanetMeta } from "./planetsApi";
import { getBortleColor } from "./utils/colours";
import { pickPlanetAt } from "./utils/picking";
import { drawPlanets } from "./utils/drawPlanets";

export default function PlanetCanvas({ lat, lon, setSelectedPlanet }) {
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

  // Reset when location changes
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
      const planetsList = await fetchVisiblePlanets(latNum, lonNum);

      let lm = null, description = null, bortleCode = null;
      if (withPollution) {
        const pol = await fetchLightPollution(latNum, lonNum);
        lm = pol.limitingMag ?? null;
        description = pol.description ?? null;
        bortleCode = pol.bortle ?? null;
      }

      setLimitingMag(lm);
      setBortleDescription(description);
      setBortleLevel(bortleCode);
      setPlanets(planetsList);
      drawPlanets(canvasRef.current, planetsList, lm);
      setHasLoadedOnce(true);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleMouseMove(e) {
    const { index, dist } = pickPlanetAt(canvasRef.current, planets, e.clientX, e.clientY);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = dist !== Infinity ? "pointer" : "default";
      drawPlanets(canvasRef.current, planets, limitingMag, index);
    }
  }

  function handleClick(e) {
    const { index, dist } = pickPlanetAt(canvasRef.current, planets, e.clientX, e.clientY);
    if (dist === Infinity || index == null) return;

    const p = planets[index];
    if (typeof setSelectedPlanet === "function") {
      setSelectedPlanet({ name: String(p.name).toLowerCase() });

      fetchPlanetMeta(p.name)
        .then(data => {
          setSelectedPlanet({
            name: data.name,
            radiusScale: data.size ?? 1,
            periodScale: data.periodScale ?? 24,
            tiltDeg: data.tiltDeg ?? 0
          });
        })
        .catch(() => { });
    }

    drawPlanets(canvasRef.current, planets, limitingMag, index);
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
            <p><strong>Limiting Magnitude:</strong> {limitingMag}</p>
            <p style={{ color: getBortleColor(bortleLevel) }}>
              <strong>Sky Quality:</strong> {bortleDescription ?? "No data for this area."}
            </p>
          </>
        ) : (
          <>
            <p><strong>Limiting Magnitude:</strong> --</p>
            <p><strong>Sky Quality:</strong> --</p>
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
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      />
    </div>
  );
}
