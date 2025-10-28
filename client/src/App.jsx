// src/App.jsx
import React, { useEffect, useState } from "react";
import "./App.css";
import PlanetCanvas from "./PlanetCanvas.jsx";
import MapLeaflet from "./MapLeaflet.jsx";

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState(null);

  useEffect(() => {
    if (!selectedLocation) {
      setSelectedLocation({ lat: 45.5017, lng: -73.5673 });
    }
  }, [selectedLocation]);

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
            value={selectedLocation}
            onChange={setSelectedLocation}
            className="map-wrapper"
          />
          <div className="coords-row">
            <span className="coords-label">Selected:</span>
            <span className="coords-value">
              {selectedLocation
                ? `lat ${selectedLocation.lat.toFixed(4)}, lon ${selectedLocation.lng.toFixed(4)}`
                : "—"}
            </span>
            <button className="coords-clear" onClick={() => setSelectedLocation(null)}>
              Clear
            </button>
          </div>
        </section>

        <section className="canvas-panel">
          <PlanetCanvas lat={selectedLocation?.lat} lon={selectedLocation?.lng} />
        </section>
      </main>
    </div>
  );
}
