import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";

function ClickHandler({ onChange }) {
  useMapEvents({
    click(e) {
      onChange?.(e.latlng);
    },
  });
  return null;
}

export default function MapLeaflet({ value, onChange, className }) {
  //Montreal default coords
  const center = value ? [value.lat, value.lng] : [45.5017, -73.5673];
  const defaultZoom = 11;

  return (
    <div className={className}>
      <MapContainer
        center={center}
        zoom={defaultZoom}
        scrollWheelZoom
        className="planet-map"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        {value && (
          <Marker position={[value.lat, value.lng]}>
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
