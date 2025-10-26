import { db } from '../db/db.mjs';
import fs from 'fs/promises';
import path from 'path';

// Paths to JSON files
const planetsPath = path.join('data', 'planets.json');
const lightPollutionPath = path.join('data', 'GaN2024.json');

async function seed() {
  try {
    // Connect to MongoDB database
    await db.connect('Skydar');

    // ===== Planets Collection =====
    await db.setCollection('planets');

    const planetsRaw = await fs.readFile(planetsPath, 'utf-8');
    const planetsJSON = JSON.parse(planetsRaw);

    // Planets data is under "objects"
    const planetsData = planetsJSON.objects;

    // Validate planets: must have a name and size (numeric)
    const validPlanets = planetsData.filter(p => p.name && p.size && !isNaN(p.size));

    const planetsInserted = await db.createMany(validPlanets);
    console.log(`Inserted ${planetsInserted} planets`);

    // ===== Light Pollution Collection =====
    await db.setCollection('lightpollution');

    const lightRaw = await fs.readFile(lightPollutionPath, 'utf-8');
    const lightData = JSON.parse(lightRaw);

    // Validate: Latitude and Longitude must exist and be numbers
    const validLight = lightData
      .filter(d => d.Latitude && d.Longitude && !isNaN(d.Latitude) && !isNaN(d.Longitude))
      .map(d => ({
        ...d,
        location: {
          type: 'Point',
          coordinates: [parseFloat(d.Longitude), parseFloat(d.Latitude)] 
        }
      }));

    const lightInserted = await db.createMany(validLight);
    console.log(`Inserted ${lightInserted} light pollution records`);

  } catch (e) {
    console.error('Could not seed database:', e);
  } finally {
    // Close DB connection
    if (db) await db.close();
    process.exit();
  }
}

seed();
