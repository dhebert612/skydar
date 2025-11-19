import { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { fetchVisiblePlanets, fetchLightPollution, fetchPlanetMeta } from "./planetsApi";
import { getBortleColor } from "./utils/colours";
import { pickPlanetAt } from "./utils/picking";
import { drawPlanets } from "./utils/drawPlanets";
import { adjustPositions } from "./utils/layout";

export default function PlanetCanvas({ lat, lon, setSelectedPlanet, time }) {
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

  const ric = useMemo(() => {
    return (
      window.requestIdleCallback ||
      function (cb) {
        return setTimeout(() => cb({ timeRemaining: () => 50 }), 0);
      }
    );
  }, []);

  const loadPlanets = useCallback(async (withPollution = false) => {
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
      const planetsList = await fetchVisiblePlanets(latNum, lonNum, time.toISOString());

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

      const laidOut = adjustPositions(planetsList);
      setPlanets(laidOut);

      drawPlanets(canvasRef.current, laidOut, lm);
      setHasLoadedOnce(true);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [lat, lon, time]);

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
    if (hasLoadedOnce) return;

    const idleId = ric(() => {
      loadPlanets(false);
    });

    return () => {
      if (window.cancelIdleCallback) {
        cancelIdleCallback(idleId);
      } else {
        clearTimeout(idleId);
      }
    };
  }, [lat, lon, hasLoadedOnce, ric, loadPlanets]);

  useEffect(() => {
    if (lat == null || lon == null) return;
    if (!hasLoadedOnce) return;

    // Reload planets when time changes
    loadPlanets(showLightPollution);
  }, [time, lat, lon, hasLoadedOnce, showLightPollution, loadPlanets]);

  function handleClick(e) {
    const canvas = canvasRef.current;
    const { index, dist } = pickPlanetAt(canvas, planets, e.clientX, e.clientY);
    if (dist === Infinity || index == null) return;

    const p = planets[index];
    const clickedKey = String(p.name).toLowerCase();

    if (typeof setSelectedPlanet === "function") {
      setSelectedPlanet(prev => ({
        ...prev,
        ...p,
        name: clickedKey,
        radiusScale: p.radiusScale ?? p.size ?? 1,
      }));

      fetchPlanetMeta(p.name)
        .then(data => {
          if (!data) return;
          setSelectedPlanet(prev => {
            if (prev?.name && prev.name !== clickedKey) return prev;

            return {
              ...prev,
              ...data,
              name: data.name ?? clickedKey,
              radiusScale: data.radiusScale ?? data.size ?? prev?.radiusScale ?? 1,
            };
          });
        })
        .catch(() => {});
    }
    drawPlanets(canvas, planets, limitingMag, null);
  }

  return (
    <div id="planet-container">
      <p style={{ color: '#999', fontSize: '14px' }}>
        Viewing time: {time.toLocaleString()}
      </p>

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

      <div className={`pollution-info show`}>
        {showLightPollution && limitingMag === null ? (
          <>
            <p style={{ color: "#ff8888" }}>
              <strong>No light pollution data available for this area.</strong>
            </p>
            <p>Try selecting another point on the map.</p>
          </>
        ) : (
          <>
            <p><strong>Limiting Magnitude:</strong> {limitingMag ?? "--"}</p>
            <p style={{ color: getBortleColor(bortleLevel) }}>
              <strong>Sky Quality:</strong> {bortleDescription ?? "--"}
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
        onClick={handleClick}
      />

      <p style={{
        marginTop: "0.75rem",
        fontSize: "0.9rem",
        opacity: 0.8,
        color: "#a8c9ff",
        textAlign: "center"
      }}>
        Click a planet to view its 3D model.
      </p>
    </div>
  );
}
