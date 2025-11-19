/**
 * Fetches the list of planets visible above the horizon for a given location and time.
 *
 * @async
 * @function fetchVisiblePlanets
 *
 * @param {number|string} lat - Latitude of the observer.
 * @param {number|string} lon - Longitude of the observer.
 * @param {string} [isoDate] - Optional ISO datetime string (UTC). If omitted, the server uses current time.
 *
 * @returns {Promise<Array<Object>>} Array of visible planet objects.
 *
 * @throws {Error} If the server response is not OK.
 *
 * @example
 * const planets = await fetchVisiblePlanets(45.5, -73.6);
 * console.log(planets);
 */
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

/**
 * Fetches light pollution information (limiting magnitude + Bortle class).
 *
 * @async
 * @function fetchLightPollution
 *
 * @param {number|string} lat - Latitude of the observer.
 * @param {number|string} lon - Longitude of the observer.
 *
 * @returns {Promise<Object>} Light pollution object:
 *  - limitingMag {number|null}
 *  - description {string|null}
 *  - bortle {number|string|null}
 *
 * @throws {Error} If the server returns a non-OK code other than 404.
 *
 * @example
 * const lp = await fetchLightPollution(45.5, -73.6);
 * console.log(lp.bortle);
 */
export async function fetchLightPollution(lat, lon) {
  const res = await fetch(`/api/v1/lightpollution?lat=${Number(lat)}&lon=${Number(lon)}`);

  if (res.status === 404) {
    return { limitingMag: null, description: null, bortle: null };
  }

  if (!res.ok) {
    throw new Error("Failed to load light pollution");
  }

  return await res.json();
}

/**
 * Fetches detailed metadata for a single planet (size, brightness, tilt, wiki link, etc.).
 *
 * @async
 * @function fetchPlanetMeta
 *
 * @param {string} name - The name of the planet (case-insensitive).
 *
 * @returns {Promise<Object>} Metadata for the planet.
 *
 * @throws {Error} If the planet metadata is not found.
 *
 * @example
 * const mars = await fetchPlanetMeta("mars");
 * console.log(mars.size, mars.brightnessHint);
 */
export async function fetchPlanetMeta(name) {
  const key = String(name || "").toLowerCase();
  const res = await fetch(`/api/v1/planets/${encodeURIComponent(key)}`);

  if (!res.ok) {
    throw new Error(`No metadata for ${key}`);
  }

  return res.json();
}