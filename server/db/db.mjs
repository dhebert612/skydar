import { MongoClient, ServerApiVersion } from 'mongodb';
import process from 'node:process';
import fs from 'node:fs';

const dbUrl = process.env.ATLAS_URI_PROD;
let instance = null;

class DB {
  constructor() {
    if (!instance) {
      instance = this;
      this.mongoClient = null;
      this.db = null;
      this.collection = null;
      this.envLoaded = false;
    }
    return instance;
  }

  loadEnvOnce() {
    if (!this.envLoaded && fs.existsSync('.env') && typeof process.loadEnvFile === 'function') {
      process.loadEnvFile('.env');
      this.envLoaded = true;
    }
  }

  async connect(dbName) {
    if (instance.db) return;

    this.loadEnvOnce();

    const dbUrl = process.env.ATLAS_URI_PROD;
    if (!dbUrl) {
      throw new Error('ERROR: Missing ATLAS_URI_PROD in environment.');
    }


    this.mongoClient = new MongoClient(dbUrl, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
    await instance.mongoClient.connect();
    instance.db = await instance.mongoClient.db(dbName);
    await instance.mongoClient.db(dbName).command({ ping: 1 });
    console.log('Successfully connected to MongoDB database', dbName);
  }

  async setCollection(collectionName) {
    instance.collection = await instance.db.collection(collectionName);
  }

  async close() {
    await instance.mongoClient.close();
    this.db = null;
    this.collection = null;
  }

  async createMany(docs) {
    const result = await instance.collection.insertMany(docs);
    return result.insertedCount;
  }
}

export const db = new DB();
