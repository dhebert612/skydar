import { db } from '../db/db.mjs';
import fs from 'fs/promises';
import path from 'path';

/**
 * Seeds the database with planet metadata and light pollution data.
 *
 * Loads JSON files from the /data folder, validates each entry, and inserts
 * cleaned documents into their respective MongoDB collections.
 *
 * @async
 * @function seed
 * @param {import('../db/db.mjs').Database} [providedDB] - Optional database instance
 *        (used for testing). If not provided, the default db instance is used.
 * @param {object} [fsModule=fs] - Optional fs module override (for testing/mocking).
 *
 * @returns {Promise<void>}
 *
 * @throws Will log errors if JSON files cannot be read or database insertion fails.
 *
 * @example
 * import { seed } from './seed.mjs';
 * await seed(); // seeds using default DB
 */
export async function seed(providedDB, fsModule = fs) {
  const dbInstance = providedDB || db;
  let connectedHere = false;

  // Define paths here
  const planetsPath = path.join('data', 'planets.json');
  const lightPollutionPath = path.join('data', 'GaN2024.json');

  try {
    // Connect to DB only if caller didn't provide one
    if (!providedDB) {
      await dbInstance.connect('Skydar');
      connectedHere = true;
    }

    // ===== Planets Collection =====
    await dbInstance.setCollection('planets');
    const planetsRaw = await fsModule.readFile(planetsPath, 'utf-8');
    const planetsJSON = JSON.parse(planetsRaw);

    // Validate planets: must have name + numeric size
    const validPlanets = planetsJSON.objects.filter(
      p => p.name && p.size && !isNaN(p.size)
    );

    const planetsInserted = await dbInstance.createMany(validPlanets);
    console.log(`Inserted ${planetsInserted} planets`);

    // ===== Light Pollution Collection =====
    await dbInstance.setCollection('lightpollution');
    const lightRaw = await fsModule.readFile(lightPollutionPath, 'utf-8');
    const lightData = JSON.parse(lightRaw);

    const validLight = lightData.
      filter(
        d =>
          d.Latitude &&
          d.Longitude &&
          !isNaN(d.Latitude) &&
          !isNaN(d.Longitude)
      ).
      map(d => ({
        ...d,
        location: {
          type: 'Point',
          coordinates: [parseFloat(d.Longitude), parseFloat(d.Latitude)]
        }
      }));

    const lightInserted = await dbInstance.createMany(validLight);
    console.log(`Inserted ${lightInserted} light pollution records`);

  } catch (e) {
    console.error('Could not seed database:', e);
  } finally {
    if (connectedHere) await dbInstance.close();
    if (!providedDB) process.exit();
  }
}
