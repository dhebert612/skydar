import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Html } from '@react-three/drei'
import { Suspense, useEffect, useState, useRef } from 'react'
import PlanetSphere from './Sphere'

//https://r3f.docs.pmnd.rs/api/canvas
//I used this as reference for customizing the canvas

export default function Viewer({ planet, viewRef }) {
  const textureURL = `${import.meta.env.BASE_URL}images/${(planet?.name || 'earth').toLowerCase()}.jpg`;
  const rotationHours = planet?.period ?? 24;
  const tiltDeg = planet?.tiltDeg ?? 0;

  const name = (planet?.name || 'earth');
  const prettyName = name.charAt(0).toUpperCase() + name.slice(1);

  const meanRadiusKm = Number.isFinite(planet?.size) ? planet.size : (planet?.radiusScale ?? 1);
  const earthRadiusKm = 6371.1;
  const sizeVsEarth = Number.isFinite(meanRadiusKm) ? (meanRadiusKm / earthRadiusKm) : null;

  const EARTH_ROTATION_H = 23.934469591898022;
  const periodScaleFromRotation = Number.isFinite(planet?.rotation?.period)
    ? (planet.rotation.period / EARTH_ROTATION_H)
    : null;
  const dayLengthVsEarth = Number.isFinite(planet?.periodScale)
    ? planet.periodScale
    : periodScaleFromRotation;

  const hasAppMag = Number.isFinite(planet?.mag);
  const magnitude = hasAppMag ? planet.mag : planet?.absMag;

  function brightnessHintFromAppMag(m) {
    if (!Number.isFinite(m)) return null;
    if (m <= -4) return 'Extremely bright';
    if (m <= -2) return 'Very bright';
    if (m <= 0) return 'Bright';
    if (m <= 3) return 'Moderate';
    if (m <= 6) return 'Faint';
    if (m <= 100) return 'We are on earth';
    return 'Not visible';
  }
  const brightnessHint = brightnessHintFromAppMag(magnitude);

  const fov = 45;

  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
  const el = containerRef.current;
  if (!el) {
    setInView(true);
    return;
  }

  if (typeof IntersectionObserver === "undefined") {
    setInView(true);
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting || entry.intersectionRatio > 0.1) {
          setInView(true);
          observer.disconnect();
        }
      });
    },
    {
      root: null,
      threshold: 0.1,
    }
  );

  observer.observe(el);
  return () => observer.disconnect();
  }, []);

  return (
    <section className="viewerPanel viewerPanel--wide" ref={viewRef}>
      <div className="viewerGrid">
        {/* left planet */}
        <div className="viewerCanvasBox">
          {inView && (
            <Canvas
              dpr={[1, 1.5]}        
              style={{ 
                width: "100%", 
                height: "100%",  
                display: "block" 
              }}
              camera={{ position: [0, 0, 4], fov }}
            >
              <ambientLight intensity={0.25} />
              <directionalLight position={[5, 5, 5]} intensity={1.1} />

              <Suspense fallback={<Html center>Loading…</Html>}>
                <PlanetSphere
                  textureURL={textureURL}
                  rotationHours={rotationHours}
                  tiltDeg={tiltDeg}
                />
              </Suspense>

              <OrbitControls enableDamping dampingFactor={0.05} enableZoom={false} />
            </Canvas>
          )}
        </div>

        {/* right Description */}
        <aside className="viewerInfoPanel">
          <h3 className="viewerTitle" style={{ marginTop: 0 }}>
            {prettyName}{' '}
          </h3>

          <ul style={{ listStyle: 'none', padding: 0, margin: '0.25rem 0', lineHeight: 1.6 }}>
            <li>
              <strong>Mean radius (km):</strong> {meanRadiusKm}
            </li>
            <li>
              <strong>Size vs Earth:</strong> {sizeVsEarth ? `${sizeVsEarth.toFixed(2)}×` : '—'}
            </li>
            <li>
              <strong>Naked-eye brightness:</strong>{' '}
              {Number.isFinite(magnitude)
                ? `${magnitude.toFixed(2)} (${brightnessHint})${hasAppMag ? '' : ' • using absolute magnitude'}`
                : '—'}
            </li>
            <li>
              <strong>One day on {name} is</strong>{' '}
              {Number.isFinite(dayLengthVsEarth) ? `${dayLengthVsEarth.toFixed(2)} Earth days` : '—'}
              .
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
