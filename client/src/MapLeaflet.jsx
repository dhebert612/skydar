import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";

const iconUrl = new URL("leaflet/dist/images/marker-icon.png", import.meta.url).toString();
const iconRetinaUrl = new URL("leaflet/dist/images/marker-icon-2x.png", import.meta.url).toString();
const shadowUrl = new URL("leaflet/dist/images/marker-shadow.png", import.meta.url).toString();

L.Icon.Default.mergeOptions({
  iconUrl,
  iconRetinaUrl,
  shadowUrl,
});

function ClickHandler({ onChange, bounds }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      // Clamp coordinates to bounds
      const clampedLat = Math.max(bounds[0][0], Math.min(lat, bounds[1][0]));
      const clampedLng = Math.max(bounds[0][1], Math.min(lng, bounds[1][1]));
      onChange?.({ lat: clampedLat, lng: clampedLng });
    },
  });
  return null;
}

export default function MapLeaflet({ value, onChange, className }) {
  useEffect(() => {
    import('leaflet/dist/leaflet.css');
  }, []);
  // Montreal default coords
  const center = value ? [value.lat, value.lng] : [45.5017, -73.5673];
  const defaultZoom = 11;

  // World bounds
  const bounds = [
    [-90, -180],
    [90, 180],
  ];

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={defaultZoom}
        scrollWheelZoom
        className="planet-map"
        worldCopyJump={true}
        maxBounds={bounds}
        maxBoundsViscosity={1.0}
        minZoom={2}  
        maxZoom={18}  
      >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors &copy; Carto"
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"
        subdomains={['a','b','c','d']}
      />

        <ClickHandler onChange={onChange} bounds={bounds} />
        {value && (
          <Marker
            position={[
              Math.max(bounds[0][0], Math.min(value.lat, bounds[1][0])),
              Math.max(bounds[0][1], Math.min(value.lng, bounds[1][1])),
            ]}
          >
            <Popup>
              <div className="planet-popup">
                <div className="planet-popup-title">Observation point</div>
                <div>Lat: {value.lat.toFixed(4)}</div>
                <div>Lon: {value.lng.toFixed(4)}</div>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
