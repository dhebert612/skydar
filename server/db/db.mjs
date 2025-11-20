import { MongoClient, ServerApiVersion } from 'mongodb';
import process from 'node:process';
import dotenv from 'dotenv';


let instance = null;

class DB {
  constructor() {
    if (!instance) {
      instance = this;
      this.mongoClient = null;
      this.db = null;
      this.collection = null;
    }
    return instance;
  }

  async connect(dbName) {
    dotenv.config();
    if (instance.db) return;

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
