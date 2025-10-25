import express from 'express';
import { planetsAbove } from '../utils/ephemeris.mjs';
import { altAzToCanvasPolar } from '../utils/coords.mjs';

const router = express.Router();

// Default canvas settings
const CX = 250;
const CY = 250;
const RADIUS = 200;

// Returns list of planets visible above the horizon at the given location
router.get('/api/planets/visible', (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ message: 'Missing lat/lon parameters' });
  }

  const isoDate = new Date().toISOString();
  const visiblePlanets = planetsAbove(parseFloat(lat), parseFloat(lon), isoDate);

  // Return 404 if no planets are visible
  if (!visiblePlanets || visiblePlanets.length === 0) {
    return res.status(404).json({ message: 'No planets visible' });
  }

  // Convert to (x, y) canvas coordinates for each planet in JSON response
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