export async function fetchVisiblePlanets(lat, lon, isoDate) {
  let url = `/api/v1/planets/visible?lat=${Number(lat)}&lon=${Number(lon)}`;
  if (isoDate) {
    url += `&isoDate=${encodeURIComponent(isoDate)}`;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to load planets");
  const data = await res.json();
  return data.planets || [];
}

export async function fetchLightPollution(lat, lon) {
  const res = await fetch(`/api/v1/lightpollution?lat=${Number(lat)}&lon=${Number(lon)}`);
  if (res.status === 404) return { limitingMag: null, description: null, bortle: null };
  if (!res.ok) throw new Error("Failed to load light pollution");
  return await res.json();
}

export async function fetchPlanetMeta(name) {
  const key = String(name || "").toLowerCase();
  const res = await fetch(`/api/v1/planets/${encodeURIComponent(key)}`);
  if (!res.ok) throw new Error(`No metadata for ${key}`);
  return res.json();
}