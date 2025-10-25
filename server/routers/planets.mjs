import express from 'express';
import { planetsAbove } from '../utils/ephemeris.mjs';

const router = express.Router();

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

  res.json({ planets: visiblePlanets });
});

export default router;