import { useEffect, useState } from "react";
import "./App.css";
import PlanetCanvas from "./PlanetCanvas.jsx";
import MapLeaflet from "./MapLeaflet.jsx";
import Viewer from "./Viewer.jsx";

const earth = {
  name: "earth",
  periodScale: 23.9344696,
  tiltDeg: 23.439,
};

export default function App() {
  const [selectedPlanet, setSelectedPlanet] = useState(earth)
  const [selectedLocation, setSelectedLocation] = useState(null);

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
            <span className="coords-label">Selected:</span>
            <span className="coords-value">
              {selectedLocation
                ? `lat ${selectedLocation.lat.toFixed(4)}, lon ${selectedLocation.lng.toFixed(4)}`
                : "—"}
            </span>

            <button className="coords-clear" onClick={() => setSelectedLocation(null)}>
              Clear
            </button>

            <button className="coords-copy"
              onClick={() => {
                if (selectedLocation) {
                  const coords = `${selectedLocation.lat}, ${selectedLocation.lng}`;
                  navigator.clipboard.writeText(coords);
                }
              }}
            >
              Copy
            </button>

          </div>
        </section>

        <section className="canvas-panel">
          <PlanetCanvas lat={selectedLocation?.lat} lon={selectedLocation?.lng} setSelectedPlanet={setSelectedPlanet}  />
        </section>
        <Viewer planet={selectedPlanet}/>
      </main>
    </div>
  );
}
