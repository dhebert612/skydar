// Handles requests to get light pollution data based on latitude and longitude.

import express from 'express';
import { getBortle } from '../utils/bortle.mjs';

/**
 * Light Pollution API Router
 *
 * Provides an endpoint to fetch the nearest light pollution measurement based
 * on latitude and longitude. Uses a 2dsphere geospatial query and converts
 * limiting magnitude values to Bortle class information.
 *
 * @module routers/lightPollutionRouter
 */

/**
 * @typedef {Object} LightPollutionResponse
 * @property {number} lat - The latitude used for the query.
 * @property {number} lon - The longitude used for the query.
 * @property {number} limitingMag - The limiting magnitude of the nearest data point.
 * @property {number} bortle - The computed Bortle scale class.
 * @property {string} description - Human-friendly explanation of the Bortle class.
 */

export default function lightPollutionRouter(db) {
  const router = express.Router();

  
  /**
   * @swagger
   * /api/v1/lightpollution:
   *   get:
   *     summary: Get nearest light pollution data
   *     parameters:
   *       - in: query
   *         name: lat
   *         required: true
   *         schema: { type: number }
   *       - in: query
   *         name: lon
   *         required: true
   *         schema: { type: number }
   *     responses:
   *       200: { description: Light pollution data returned }
   *       400: { description: Invalid or missing lat/lon }
   *       404: { description: No data found nearby }
   *       500: { description: Server error }
   */

  /**
   * Handler for GET /api/v1/lightpollution
   *
   * @function getLightPollution
   * @description
   * Finds the nearest light pollution value using geospatial search and returns
   * limiting magnitude with its Bortle class. Sets a 1-hour browser cache.
   *
   * @param {express.Request} req - Incoming request
   * @param {express.Response} res - Response to send back
   * @returns {void} Sends JSON response of type {@link LightPollutionResponse}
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

      // Use $near to find the closest point (by using 2dsphere index)
      //  --> I already created index in MongoDB shell
      const closest = await db.collection.findOne({
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [userLon, userLat] 
            },
            $maxDistance: 500000
          }
        }
      });

      if (!closest) {
        return res.status(404).json({ error: 'No light pollution data found' });
      }

      //Extract the limiting magnitude from the closest record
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
    }
  });

  return router;
}
