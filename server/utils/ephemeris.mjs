import { Observer, AstroTime, Equator, Horizon, Illumination } from 'astronomy-engine';
import { altAzToCanvasPolar } from './coords.mjs';

// Kilometer per astronomical unit
// Which is based on the avg distance from earth to sun
/**
 * Kilometers per astronomical unit.
 * @type {number}
 */
const kmPerAu = 149_597_870.7;

/**
 * List of planets supported by Astronomy Engine.
 * @type {string[]}
 */
const planets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

/**
 * Planet position record returned by planetAt().
 *
 * @typedef {Object} PlanetRecord
 * @property {string} name - Planet name
 * @property {number} altDeg - Altitude in degrees
 * @property {number} azDeg - Azimuth in degrees
 * @property {number} mag - Apparent visual magnitude
 * @property {number} distanceKm - Distance from Earth in kilometers
 */

/**
 * Computes altitude, azimuth, visual magnitude, and Earth-distance
 * for a given planet at a specific time and observer location.
 *
 * @function planetAt
 * @param {string} name - Planet name ("Mars", "Venus", etc.)
 * @param {number} lat - Observer latitude
 * @param {number} lon - Observer longitude
 * @param {string|Date} isoDate - ISO timestamp or Date object
 * @returns {PlanetRecord}
 */
function planetAt(name, lat, lon, isoDate) {
  // Observer is location which we want to observe planets
  const observer = new Observer(lat, lon, 0);

  // Normalize time output for astro-engine.
  const time = new AstroTime(isoDate instanceof Date ? isoDate : new Date(isoDate));

  const ofDate = true;
  // Include tiny shifts due to earth's motion for more precision.
  const aberration = true;

  // Compute the planet's equatorial coordinates (RA and DEC) relative to Earth and distance
  const equator = Equator(name, time, observer, ofDate, aberration);

  // Convert RA and DEC into ALT and AZ which are relative coordinates from observer
  const horizon = Horizon(time, observer, equator.ra, equator.dec, 'normal');

  // Apparent visual magnitude of planet
  const illumination = Illumination(name, time);

  return {
    name,
    altDeg: horizon.altitude,
    azDeg: horizon.azimuth,
    mag: illumination.mag,
    distanceKm: equator.dist * kmPerAu
  };
}

/**
 * Computes all visible planets above a minimum altitude,
 * and converts their alt/az into canvas coordinates.
 *
 * @function planetsAbove
 * @param {number} lat - Observer latitude
 * @param {number} lon - Observer longitude
 * @param {string|Date} isoDate - ISO date string or Date object
 * @param {number} [altMin=2] - Minimum altitude (degrees)
 * @returns {Array<PlanetRecord & {x: string, y: string}>}
 *
 * @example
 * planetsAbove(45.5, -73.6, "2025-02-01T03:00:00Z");
 */
function planetsAbove(lat, lon, isoDate, altMin = 2) {
  const out = [];
  for (const p of planets) {
    try {
      const rec = planetAt(p, lat, lon, isoDate);
      if (rec.altDeg >= altMin) {
        const { x, y } = altAzToCanvasPolar({ altDeg: rec.altDeg, azDeg: rec.azDeg });
        out.push({ ...rec, x, y });
      }
    } catch {
      continue;
    }
  }
  return out;
}

export { planetsAbove };