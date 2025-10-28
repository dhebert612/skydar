import React, { useState } from "react";
import "./App.css";
import PlanetCanvas from "./PlanetCanvas.jsx";
import MapLeaflet from "./MapLeaflet.jsx";

export default function App() {
  const [mapLoc, setMapLoc] = useState(null); // { lat, lng } or null

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Planet Viewer</h1>
      </header>

      <main>
        <section className="map-panel">
          <h3 className="panel-title">Pick an observation point</h3>
          <p className="panel-help">Click anywhere on the map to set your location.</p>
          <MapLeaflet
            value={mapLoc}
            onChange={setMapLoc}
            className="map-wrapper"
          />
          <div className="coords-row">
            <span className="coords-label">Selected:</span>
            <span className="coords-value">
              {mapLoc ? `lat ${mapLoc.lat.toFixed(4)}, lon ${mapLoc.lng.toFixed(4)}` : "—"}
            </span>
            <button className="coords-clear" onClick={() => setMapLoc(null)}>Clear</button>
          </div>
        </section>

        <section className="canvas-panel">
          <PlanetCanvas />
        </section>
      </main>
    </div>
  );
}
