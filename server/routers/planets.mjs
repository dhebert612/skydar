/* eslint-disable max-len */
import express from 'express';
import { planetsAbove } from '../utils/ephemeris.mjs';

/**
 * Planets API Router
 *
 * Provides endpoints to get:
 *  - Visible planets above the horizon
 *  - Metadata for all planets
 *  - Metadata for a specific planet
 *
 * Metadata is loaded from MongoDB at startup and cached in memory for fast access.
 */


const router = express.Router();
const EARTH_ROATION_PERIOUD = 23.934469591898022;
const EARTH_RADIUS_KM = 6371.1;

let META_BY_NAME = new Map();
let META_ALL_CACHE = null;
const META_NAME_CACHE = new Map();

/**
 * @typedef {Object} PlanetMeta
 * @property {string} wikiname - Name used on Wikipedia
 * @property {number[]} colour - RGBA color values (0–1 floats)
 * @property {number} size - Radius in kilometers
 * @property {number} absMag - Absolute magnitude
 * @property {number} period - Rotation period (hours)
 * @property {number} tiltDeg - Axial tilt in degrees
 */

/**
 * @typedef {Object} PlanetDerivedFields
 * @property {string|null} wikiUrl - Full Wikipedia URL
 * @property {number|null} sizeVsEarth - Size relative to Earth's radius (=1)
 * @property {string|null} brightnessHint - Description of brightness
 * @property {number} periodScale - Rotation period relative to Earth
 * @property {number} dayLengthVsEarth - Day length relative to Earth
 */

function setAllMetaCache(arr) { 
  META_ALL_CACHE = arr; 
}

function getAllMetaCache() { 
  return META_ALL_CACHE; 
}

function setNameMetaCache(key, data) { 
  META_NAME_CACHE.set(key, data); 
}

function getNameMetaCache(key) { 
  return META_NAME_CACHE.get(key) || null; 
}

/**
 * Validates query params for /planets/visible.
 * Ensures lat/lon are valid numbers, isoDate is valid, and altMin is 0–90.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 */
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

  let when = new Date();
  if (isoDate !== undefined) {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        error: 'isoDate must be a valid datetimestring format yyyy-mm-ddTHH:mm:ss.SSSZ'
      });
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

/**
 * Validates a planet name from the route params.
 * Converts the name to lowercase and rejects empty values.
 */
function validateName(req, res, next) {
  const { name } = req.params;
  if (!name || typeof name !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid planet name' });
  }
  req.planetName = String(name).toLowerCase();
  next();
}

/**
 * Converts absolute magnitude into a brightness description string.
 *
 * @param {number} absMag
 * @returns {string|null}
 */
function brightnessHintFromAbsMag(absMag) {
  if (!Number.isFinite(absMag)) return null;
  if (absMag <= -4) return 'Extremely bright';
  if (absMag <= -2) return 'Very bright';
  if (absMag <=  0) return 'Bright';
  return 'Dim';
}

/**
 * Generates derived metadata fields for a given planet.
 *
 * @param {string} name - Planet name
 * @param {PlanetMeta} meta - Base metadata
 * @returns {PlanetDerivedFields}
 */
function makeDerivedFields(name, meta) {
  const size = Number(meta?.size);
  const absMag = Number(meta?.absMag);
  const period = Number(meta?.period);

  const sizeVsEarth = Number.isFinite(size) ? size / EARTH_RADIUS_KM : null;
  const periodScale = Number.isFinite(period) ? period / EARTH_ROATION_PERIOUD : 1;
  const dayLengthVsEarth = periodScale;
  const wikiname = meta?.wikiname ?? name;
  const wikiUrl = wikiname
    ? `https://en.wikipedia.org/wiki/${String(wikiname).replaceAll(' ', '_')}`
    : null;

  return {
    wikiUrl,
    sizeVsEarth,
    brightnessHint: brightnessHintFromAbsMag(absMag),
    periodScale,
    dayLengthVsEarth,
  };
}

export default function planetsRouter(db) {
  // Load planet metadata from the database
  (async () => {
    try {
      await db.connect('Skydar');
      await db.setCollection('planets');

      // Some test fakes provide a `collection` object that isn't a
      // full MongoDB Collection (or setCollection)
      // This will make it so we don't call `.find()` when it's not available
      if (db.collection && typeof db.collection.find === 'function') {
        const allPlanets = await db.collection.find().toArray();

        META_BY_NAME = new Map(
          allPlanets.map(o => [o.name.toLowerCase(), {
            wikiname: o.wikiname ?? o.name,
            colour: o.color,
            size: o.size,
            absMag: o.absMag,
            period: o.rotation.period,
            tiltDeg: o.rotation.axialTilt
          }])
        );

        setAllMetaCache(
          Array.from(META_BY_NAME.entries()).map(([name, meta]) => {
            return { name, ...meta, ...makeDerivedFields(name, meta) };
          })
        );
      } else {
        // Skip metadata load when `find` is unavailable (tests can provide
        // a fake DB or rely on in-test stubbing instead). Silent no-op.
      }

    } catch (err) {
      console.error('Error loading planet metadata from DB:', err);
    }
  })();


  /**
   * @swagger
   * /api/v1/planets/visible:
   *   get:
   *     summary: Get planets visible above the horizon
   *     parameters:
   *       - in: query
   *         name: lat
   *         required: true
   *         schema: { type: number }
   *       - in: query
   *         name: lon
   *         required: true
   *         schema: { type: number }
   *       - in: query
   *         name: isoDate
   *         schema: { type: string }
   *       - in: query
   *         name: altMin
   *         schema: { type: number }
   *     responses:
   *       200:
   *         description: List of visible planets
   *       400:
   *         description: Invalid or missing parameters
   */
  router.get('/v1/planets/visible', validateVisibleParams, (req, res) => {
    const { lat, lon, isoDate, altMin } = req.visibleQuery;
    const visiblePlanets = planetsAbove(parseFloat(lat), parseFloat(lon), isoDate, altMin);

    const planets = visiblePlanets.map(p => {
      const key = p.name.toLowerCase();
      const meta = META_BY_NAME.get(key) || {};
      const derived = makeDerivedFields(key, meta);

      return {
        ...p,
        ...meta,
        ...derived
      };
    });

    res.json({ planets });
  });


  /**
 * @swagger
 * /api/v1/planets:
 *   get:
 *     summary: Get metadata for all supported planets
 *     tags: [Planets]
 *     responses:
 *       200:
 *         description: List of planets with metadata and derived fields
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 planets:
 *                   type: array
 *                   items:
 *                     type: object
 *                     required: [name, wikiname, colour, size, absMag, period, tiltDeg, wikiUrl, sizeVsEarth, brightnessHint, periodScale, dayLengthVsEarth]
 *                     properties:
 *                       name:                { type: string, example: "jupiter" }
 *                       wikiname:            { type: string, example: "Jupiter" }
 *                       colour:
 *                         type: array
 *                         description: RGBA (0–1 floats)
 *                         items: { type: number }
 *                         minItems: 4
 *                         maxItems: 4
 *                         example: [0.87, 0.62, 0.4, 1]
 *                       size:                { type: number, description: Radius (km), example: 69911 }
 *                       absMag:              { type: number, example: -9.4 }
 *                       period:              { type: number, description: Rotation period (hours), example: 9.927953 }
 *                       tiltDeg:             { type: number, description: Axial tilt (degrees), example: 3.13 }
 *                       wikiUrl:             { type: string, format: uri, example: "https://en.wikipedia.org/wiki/Jupiter" }
 *                       sizeVsEarth:         { type: number, description: Radius relative to Earth (=1.0), example: 10.973144354977947 }
 *                       brightnessHint:      { type: string, example: "Extremely bright" }
 *                       periodScale:         { type: number, description: Rotation period vs Earth, example: 0.4147972848063731 }
 *                       dayLengthVsEarth:    { type: number, description: Day length vs Earth, example: 0.4147972848063731 }
 */
  router.get('/v1/planets', (req, res) => {
    const cachedAll = getAllMetaCache();
    if (cachedAll) {
      return res.json({ planets: cachedAll });
    }
    const fallback = Array.from(META_BY_NAME.entries()).map(([name, meta]) => {
      return { name, ...meta, ...makeDerivedFields(name, meta) };
    });
    setAllMetaCache(fallback);
    res.json({ planets: fallback });
  });

  /**
 * @swagger
 * /api/v1/planets/{name}:
 *   get:
 *     summary: Get metadata for a single planet
 *     tags: [Planets]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema: { type: string }
 *         example: "jupiter"
 *     responses:
 *       200:
 *         description: Planet metadata (includes derived fields)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [name, wikiname, colour, size, absMag, period, tiltDeg, wikiUrl, sizeVsEarth, brightnessHint, periodScale, dayLengthVsEarth]
 *               properties:
 *                 name:                { type: string, example: "jupiter" }
 *                 wikiname:            { type: string, example: "Jupiter" }
 *                 colour:
 *                   type: array
 *                   description: RGBA (0–1 floats)
 *                   items: { type: number }
 *                   minItems: 4
 *                   maxItems: 4
 *                   example: [0.87, 0.62, 0.4, 1]
 *                 size:                { type: number, description: Radius (km), example: 69911 }
 *                 absMag:              { type: number, example: -9.4 }
 *                 period:              { type: number, description: Rotation period (hours), example: 9.927953 }
 *                 tiltDeg:             { type: number, description: Axial tilt (degrees), example: 3.13 }
 *                 wikiUrl:             { type: string, format: uri, example: "https://en.wikipedia.org/wiki/Jupiter" }
 *                 sizeVsEarth:         { type: number, description: Radius relative to Earth (=1.0), example: 10.973144354977947 }
 *                 brightnessHint:      { type: string, example: "Extremely bright" }
 *                 periodScale:         { type: number, description: Rotation period vs Earth, example: 0.4147972848063731 }
 *                 dayLengthVsEarth:    { type: number, description: Day length vs Earth, example: 0.4147972848063731 }
 *       404:
 *         description: Unknown planet
 */
  router.get('/v1/planets/:name', validateName, (req, res) => {
    const key = req.planetName;

    const hit = getNameMetaCache(key);
    if (hit) {
      return res.json(hit);
    }

    const meta = META_BY_NAME.get(key);
    if (!meta) {
      return res.status(404).json({ error: `Unknown planet: ${key}` });
    }

    const derived = makeDerivedFields(key, meta);
    const payload = { name: key, ...meta, ...derived };

    setNameMetaCache(key, payload);
    res.json(payload);
  });

  return router;
}