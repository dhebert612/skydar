import {Observer, AstroTime, Equator, Horizon, Illumination}  from 'astronomy-engine';
import { altAzToCanvasPolar } from './coords.mjs';

//Kilometer per astronomical unit
//Which is based on the avg distance from earth to sun
const KM_PER_AU = 149_597_870.7;
const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

function planetAt(name, lat, lon, isoDate) {
  //Observer is location which we want to observe planets
  const observer = new Observer(lat, lon, 0);
  //Normalize time output for astro-engine.
  const time = new AstroTime(isoDate instanceof Date ? isoDate : new Date(isoDate));

  const OF_DATE = true;
  //Include tiny shifts due to earths motion for more precision.
  const ABERRATION = true;

  //Compute the planets equatorial coordinates(RA and DEC) relative to earth and distance from earth
  const equator = Equator(name, time, observer, OF_DATE, ABERRATION);
  //Convert RA and DEC into ALT and AZ which are relative coordinates from observer
  const horizon = Horizon(time, observer, equator.ra, equator.dec, 'normal');

  // Apparent visual magnitude of planet
  const illumination = Illumination(name, time);

  return {
    name,
    altDeg: horizon.altitude, 
    azDeg: horizon.azimuth,
    mag: illumination.mag,
    distanceKm: equator.dist * KM_PER_AU
  };
}

function planetsAbove(lat, lon, isoDate, altMin = 2) {
  const out = [];
  for (const p of PLANETS) {
    try {
      const rec = planetAt(p, lat, lon, isoDate);
      if (rec.altDeg >= altMin){
        const { x, y } = altAzToCanvasPolar({ altDeg: rec.altDeg, azDeg: rec.azDeg });
        out.push({ ...rec, x, y });
      }
    } catch {
      continue;
    }
  }
  return out;
}

export {planetsAbove};