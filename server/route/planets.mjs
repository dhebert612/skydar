import express from 'express';
import { planetsAbove } from './wherever-davids-function-is.mjs';

const router = express.Router();

router.get('/api/planets/visible', (req, res) => {
  const { lat, lon } = req.query;

  const isoDate = new Date().toISOString();
  const visiblePlanets = planetsAbove(parseFloat(lat), parseFloat(lon), isoDate);

  if (!visiblePlanets || visiblePlanets.length === 0) {
    return res.status(404).json({ message: 'No planets visible' });
  }

  res.json({ planets: visiblePlanets });
});

export default router;