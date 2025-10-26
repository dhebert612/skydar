// Handles requests to get light pollution data based on latitude and longitude.

import express from 'express';
import read from '../utils/load.mjs'; 
import { haversineDistance } from '../utils/haversine.mjs'; 
import { getBortle } from '../utils/bortle.mjs';

const router = express.Router();

// Simple in-memory cache to store GaN2024 data once loaded
const cache = new Map();

/**
 * GET /lightpollution?lat=..&lon=..
 * Returns the nearest light pollution observation and its Bortle classification.
 */
router.get('/api/v1/lightpollution', async (req, res) => {
  const { lat, lon } = req.query;

  // Ensure latitude and longitude are provided
  if (!lat || !lon) {
    return res.status(400).json({ error: 'Missing latitude or longitude query parameters' });
  }

  // Validate that lat/lon are numeric (accepts decimals and negatives)
  if (!/^-?\d+(\.\d+)?$/.test(lat) || !/^-?\d+(\.\d+)?$/.test(lon)) {
    return res.status(400).json({ error: 'latitude and longitude must be valid numbers' });
  }

  // Convert query params to numbers
  const userLat = parseFloat(lat);
  const userLon = parseFloat(lon);

  try {
    // Try retrieving GaN2024 data from cache; load from file if not cached
    let GAN_DATA = cache.get('GaN2024');
    if (!GAN_DATA) {
      GAN_DATA = await read('db/GaN2024.json');
      cache.set('GaN2024', GAN_DATA);
      console.log('GaN2024.json loaded into server cache');
    }

    // Start with the first observation as the initial "closest" point
    let closest = GAN_DATA[0];
    let minDist = haversineDistance(
      userLat,
      userLon,
      parseFloat(closest.Latitude),
      parseFloat(closest.Longitude)
    );

    // Iterate over all observations to find the closest match
    for (const obs of GAN_DATA) {
      const dist = haversineDistance(
        userLat,
        userLon,
        parseFloat(obs.Latitude),
        parseFloat(obs.Longitude)
      );
      if (dist < minDist) {
        minDist = dist;
        closest = obs;
      }
    }

    // Extract the limiting magnitude (how dark the sky is)
    const limitingMag = closest?.LimitingMag ? Number(closest.LimitingMag) : 0;

    // Get the Bortle class and description based on the limiting magnitude
    const bortle = getBortle(limitingMag);

    // Build the response object
    const pollutionData = {
      lat: userLat,
      lon: userLon,
      limitingMag,
      bortle: bortle.class,
      description: bortle.description,
    };

    // Enable browser-side caching for 1 hour
    res.set('Cache-Control', 'public, max-age=3600');

    // Send the result as JSON
    res.json(pollutionData);
  } catch (err) {
    console.error('Error reading GaN data:', err);
    res.status(500).json({ error: 'Failed to load light pollution data' });
  }
});

export default router;
