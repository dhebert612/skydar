export default function QuickLocations({ onSelect }) {
  const presets = [
    { label: "Montreal, Canada", lat: 45.5017, lng: -73.5673 },
    { label: "Mauna Kea Observatory (Hawaii)", lat: 19.8206, lng: -155.4681 },
    { label: "Atacama Desert (Chile)", lat: -24.6272, lng: -70.4040 },
    { label: "Jasper Dark Sky Preserve (Canada)", lat: 52.8734, lng: -118.0824 },
    { label: "Cape Town, South Africa", lat: -33.9249, lng: 18.4241 },
    { label: "Sydney, Australia", lat: -33.8688, lng: 151.2093 }
  ];

  return (
    <div className="quick-locations">
      <label htmlFor="quick-location-select" className="ql-label">
        Quick Locations
      </label>

      <select
        id="quick-location-select"
        className="ql-select"
        onChange={(e) => {
          const idx = Number(e.target.value);
          if (idx >= 0) onSelect(presets[idx]);
        }}
      >
        <option value="-1">Choose a preset...</option>
        {presets.map((p, i) => (
          <option key={i} value={i}>
            {p.label}
          </option>
        ))}
      </select>
    </div>
  );
}
