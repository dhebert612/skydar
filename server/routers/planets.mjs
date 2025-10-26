import express from 'express';
import { planetsAbove } from '../utils/ephemeris.mjs';
import { altAzToCanvasPolar } from '../utils/coords.mjs';

const router = express.Router();

// Default canvas settings
const CX = 250;
const CY = 250;
const RADIUS = 200;

function validateVisibleParams(req, res, next) {
  const { lat, lon, isoDate, altMin } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ message: 'Missing lat/lon parameters' });
  }

  if (lat < -90 || lat > 90) {
    return res.status(400).json({ error: 'lat must be a number between -90 and 90' });
  }
  if (lon < -180 || lon > 180) {
    return res.status(400).json({ error: 'lon must be a number between -180 and 180' });
  }

  let when = new Date().toISOString();
  if(isoDate !== undefined){
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({ error: 'isoDate must be a valid datetime' +
        'string format yyyy-mm-ddTHH:mm:ss.SSSZ'});
    }
    when = date;
  }

  const altMinNum = altMin === undefined ? 2 : Number(altMin);
  if (!Number.isFinite(altMinNum) || altMinNum < 0 || altMinNum > 90) {
    return res.status(400).json({ error: 'altMin must be a number between 0 and 90' });
  }

  req.visibleQuery = {
    lat: lat,
    lon: lon,
    isoDate: when.toISOString(),
    altMin: altMinNum,
  };
  next();
}

// Returns list of planets visible above the horizon at the given location
router.get('/api/planets/visible', validateVisibleParams, (req, res) => {
  const { lat, lon, isoDate, altMin } = req.visibleQuery;

  const visiblePlanets = planetsAbove(parseFloat(lat), parseFloat(lon), isoDate, altMin);

  const planetsWithCoords = visiblePlanets.map((planet) => {
    const { x, y } = altAzToCanvasPolar(
      { altDeg: planet.altDeg, azDeg: planet.azDeg },
      { cx: CX, cy: CY, radius: RADIUS }
    );
    return {
      name: planet.name,
      x,
      y,
      mag: planet.mag,
      distanceKm: planet.distanceKm,
    };
  });

  res.json({ planets: planetsWithCoords });
});

export default router;