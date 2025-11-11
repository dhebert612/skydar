import React, { useEffect, useState } from "react";
import "./App.css";
import PlanetCanvas from "./PlanetCanvas.jsx";
import MapLeaflet from "./MapLeaflet.jsx";
import TimeSelector from "./TimeSelector";
import { adjustTimeByHours, toISODate } from './utils/TimeUtils.mjs'; 

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedTime, setSelectedTime] = useState(new Date());

  useEffect(() => {
    if (!selectedLocation) setSelectedLocation({ lat: 45.5017, lng: -73.5673 });
  }, [selectedLocation]);

  useEffect(() => {
    function handleMouseMove(e) {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      document.body.style.setProperty("--star-x", `${x}px`);
      document.body.style.setProperty("--star-y", `${y}px`);
    }

    function handleScroll() {
      const scrollY = window.scrollY * 0.1;
      document.body.style.setProperty("--star-scroll", `${scrollY}px`);
    }

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll);

    handleScroll();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleTimeChange = (change) => {
    let updated;

    if (change instanceof Date) {
      updated = change;
    } else if (change === "now") {
      updated = new Date();
    } else if (change === "midnight") {
      const d = new Date(selectedTime);
      d.setHours(0, 0, 0, 0);
      updated = d;
    } else {
      updated = adjustTimeByHours(selectedTime, change);
    }

    setSelectedTime(updated);
  };


  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Skydar</h1>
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
            <div className="coords-left">
              <span className="coords-label">Selected:</span>
              <span className="coords-value">
                {selectedLocation
                  ? `${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}`
                  : "—"}
              </span>
            </div>

            <div className="coords-actions">
              <button className="coords-clear" onClick={() => setSelectedLocation(null)}>
                CLEAR
              </button>

              <button
                className="coords-copy"
                onClick={() => {
                  if (selectedLocation) {
                    navigator.clipboard.writeText(
                      `${selectedLocation.lat},${selectedLocation.lng}`
                    );
                  }
                }}
              >
                COPY
              </button>
            </div>
          </div>
        </section>

        <section className="canvas-panel">
          <h2 id="planet-title">Visible Planets Above You</h2>
          <TimeSelector onTimeChange={handleTimeChange} currentTime={selectedTime} />
          <PlanetCanvas
            lat={selectedLocation?.lat}
            lon={selectedLocation?.lng}
            time={selectedTime}
          />

        </section>

        <section className="current-time">
          <h3>Current Time: {toISODate(selectedTime)}</h3>
        </section>
      </main>
    </div>
  );
}
