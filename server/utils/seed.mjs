import { db } from '../db/db.mjs';
import fs from 'fs/promises';
import path from 'path';

export async function seed(providedDB, fsModule = fs) {
  const dbInstance = providedDB || db;
  let connectedHere = false;

  // Define paths here
  const planetsPath = path.join('data', 'planets.json');
  const lightPollutionPath = path.join('data', 'GaN2024.json');

  try {
    if (!providedDB) {
      await dbInstance.connect('Skydar');
      connectedHere = true;
    }

    // ===== Planets Collection =====
    await dbInstance.setCollection('planets');
    const planetsRaw = await fsModule.readFile(planetsPath, 'utf-8');
    const planetsJSON = JSON.parse(planetsRaw);
    const validPlanets = planetsJSON.objects.filter(p => p.name && p.size && !isNaN(p.size));
    const planetsInserted = await dbInstance.createMany(validPlanets);
    console.log(`Inserted ${planetsInserted} planets`);

    // ===== Light Pollution Collection =====
    await dbInstance.setCollection('lightpollution');
    const lightRaw = await fsModule.readFile(lightPollutionPath, 'utf-8');
    const lightData = JSON.parse(lightRaw);
    const validLight = lightData.
      filter(d => d.Latitude && d.Longitude && !isNaN(d.Latitude) && !isNaN(d.Longitude)).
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
