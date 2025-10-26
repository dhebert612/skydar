// Handles requests to get light pollution data based on latitude and longitude.

import express from 'express';
import { db } from '../db/db.mjs';
import { haversineDistance } from '../utils/haversine.mjs';
import { getBortle } from '../utils/bortle.mjs';

const router = express.Router();

/**
 * GET /api/v1/lightpollution?lat=..&lon=..
 * Returns the nearest light pollution observation and its Bortle classification.
 */
router.get('/v1/lightpollution', async (req, res) => {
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
    await db.connect('Skydar');
    await db.setCollection('lightpollution');  

    // Get all documents (we'll compute closest using haversine)
    const allData = await db.collection.find().toArray();

    if (!allData.length) {
      return res.status(404).json({ error: 'No light pollution data found' });
    }

    // Find the closest point
    let closest = allData[0];
    let minDist = haversineDistance(
      userLat,
      userLon,
      parseFloat(closest.Latitude),
      parseFloat(closest.Longitude)
    );

    for (const obs of allData) {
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
    res.json(pollutionData);

  } catch (err) {
    console.error('Error fetching light pollution data:', err);
    res.status(500).json({ error: 'Failed to fetch light pollution data' });
  } finally {
    if (db) await db.close();
  }
});

export default router;
