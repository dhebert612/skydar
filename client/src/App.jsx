import { useEffect, useState, useRef } from "react";
import TimeSelector from "./TimeSelector";
import { adjustTimeByHours } from './utils/TimeUtils.mjs'; 
import { lazy, Suspense } from "react";
import QuickLocations from "./QuickLocations";

const MapLeaflet = lazy(() => import("./MapLeaflet.jsx"));
const PlanetCanvas = lazy(() => import("./PlanetCanvas.jsx"));
const Viewer = lazy(() => import("./Viewer.jsx"));

const earth = {
  name: "earth",
  prettyName: "Earth",
  wikiname: "Earth",
  size: 6371.1,
  radiusScale: 6371.1,
  sizeVsEarth: 1.0,
  texture: "images/earth.jpg",

  mag: 100,
  brightnessHint: "We are on earth",

  rotation: {
    axialTilt: 23.4392811,
  },
  periodScale: 1.0,
  tiltDeg: 23.4392811,
};

export default function App() {
  const [resetKey, setResetKey] = useState(0);
  const [selectedPlanet, setSelectedPlanet] = useState(earth)
  const viewRef = useRef(null);
  const [selectedLocation, setSelectedLocation] = useState({ lat: 45.5017, lng: -73.5673 });
  const [selectedTime, setSelectedTime] = useState(new Date());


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

  function handlePlanetSelect(p) {
    setSelectedPlanet(p);

    setTimeout(() => {
      if (viewRef.current) {
        viewRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 50);
  }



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
      <section className="intro-panel">
        <h2 className="intro-title">Your Window to the Universe</h2>
          <p className="intro-text">
            Pick any point on Earth and uncover the planets visible above you.
            Skydar also reveals how <strong>light pollution</strong> affects your
            view of the night sky, helping you find the clearest spots for
            stargazing. With the help of science and math, we can show you the
            wonders of space!
          </p>
      </section>

      <main>
        <section className="map-panel">
          <h3 className="panel-title">Pick an observation point</h3>
          <p className="panel-help">Click anywhere on the map to set your location.</p>
          <Suspense
            fallback={
              <div className="map-wrapper map-loading">
                <p>Loading map…</p>
              </div>
            }
          >
            <MapLeaflet
              value={selectedLocation}
              onChange={setSelectedLocation}
              className="map-wrapper"
            />
          </Suspense>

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
              <button
                className="coords-clear"
                onClick={() => {
                  setSelectedLocation({ lat: 45.5017, lng: -73.5673 });     // Reset location
                  setSelectedPlanet(earth);      // Reset to Earth model
                  setSelectedTime(new Date());   // Reset time to NOW
                  setResetKey(prev => prev + 1); // Force PlanetCanvas to remount
                }}
              >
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
          <div className="quick-locations-container">
            <h4 className="ql-title">Quick Location Presets</h4>

            <QuickLocations
              onSelect={(loc) => setSelectedLocation({ lat: loc.lat, lng: loc.lng })}
            />
          </div>
        </section>

        <section className="canvas-panel">
          <h2 id="planet-title">Visible Planets Above You</h2>
          <TimeSelector onTimeChange={handleTimeChange} currentTime={selectedTime} />
          <Suspense
            fallback={
              <div className="planet-canvas-loading">
                <p>Preparing sky view…</p>
              </div>
            }
          >
            <PlanetCanvas
              key={resetKey}
              resetKey={resetKey}
              lat={selectedLocation?.lat}
              lon={selectedLocation?.lng}
              time={selectedTime}
              setSelectedPlanet={handlePlanetSelect}
            />
          </Suspense>


        </section>
        <Suspense fallback={<div>Loading 3D viewer...</div>}>
          <Viewer planet={selectedPlanet} viewRef={viewRef} />
        </Suspense>

      </main>
      <footer className="app-footer">
        <p className="footer-text">
          Data sources:&nbsp;
          <a
            href="https://gaia.ari.uni-heidelberg.de/gaiasky/repository/basedata/v057_20250717/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Gaia Sky Data Repository
          </a>{" "}
          &amp;&nbsp;
          <a
            href="https://globeatnight.org/maps-data/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Globe at Night
          </a>
        </p>

        <p className="footer-text">
          Built with&nbsp;
          <a
            href="https://react.dev/"
            target="_blank"
            rel="noopener noreferrer"
          >
            React
          </a>
          ,&nbsp;
          <a
            href="https://leafletjs.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Leaflet
          </a>
          ,&nbsp;and&nbsp;
          <a
            href="https://www.npmjs.com/package/astronomy-engine"
            target="_blank"
            rel="noopener noreferrer"
          >
            Astronomy&nbsp;Engine
          </a>
          &nbsp;with visual support from&nbsp;
          <a
            href="https://docs.pmnd.rs/react-three-fiber/getting-started/introduction"
            target="_blank"
            rel="noopener noreferrer"
          >
            React&nbsp;Three&nbsp;Fiber
          </a>
          &nbsp;and&nbsp;
          <a
            href="https://www.solarsystemscope.com/textures/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Solar&nbsp;System&nbsp;Scope&nbsp;Textures
          </a>.
        </p>

        <p className="footer-authors">
          Created by <strong>Sriraam Nadarajah</strong>, <strong>Andy Ionita</strong>, and{" "}
          <strong>David Hebert</strong>
        </p>
      </footer>
    </div>
  );
}
