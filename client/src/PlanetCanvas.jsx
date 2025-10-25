import React, { useState } from "react";

export default function PlanetCanvas() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function loadPlanets() {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocation not supported.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(`/api/planets/visible?lat=${latitude}&lon=${longitude}`);

        if (!res.ok) throw new Error("Failed to load planets");
        
        const data = await res.json();
        console.log("Fetched planets:", data.planets);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    });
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
        id="planet-canvas"
        width={500}
        height={500}
        aria-label="Sky dome"
      />
    </div>
  );
}
