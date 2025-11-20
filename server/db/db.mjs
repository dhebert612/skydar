import { MongoClient, ServerApiVersion } from 'mongodb';
import process from 'node:process';
import dotenv from 'dotenv';

let instance = null;

/**
 * Singleton wrapper around a MongoDB client and database.
 *
 * Use this class via the exported {@link db} instance. Call {@link DB#connect}
 * once at application startup and then reuse the same instance across your
 * routers and utilities.
 */
class DB {
  constructor() {
    if (!instance) {
      instance = this;
      /**
       * Underlying MongoDB client instance.
       * @type {MongoClient | null}
       */
      this.mongoClient = null;

      /**
       * Currently selected MongoDB database.
       * @type {import('mongodb').Db | null}
       */
      this.db = null;

      /**
       * Currently selected MongoDB collection.
       * @type {import('mongodb').Collection | null}
       */
      this.collection = null;
    }
    return instance;
  }

  /**
   * Connects to MongoDB and selects the given database.
   *
   * This method is safe to call multiple times. After the first successful
   * connection, subsequent calls are no-ops.
   *
   * Expects the `ATLAS_URI_PROD` environment variable to be defined.
   *
   * @param {string} dbName - Name of the database to connect to.
   * @returns {Promise<void>}
   * @throws {Error} If `ATLAS_URI_PROD` is missing or the connection fails.
   */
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

  /**
   * Sets the active collection on the currently selected database.
   *
   * You must call {@link DB#connect} successfully before using this method.
   *
   * @param {string} collectionName - Name of the collection to work with.
   * @returns {Promise<void>}
   */
  async setCollection(collectionName) {
    instance.collection = await instance.db.collection(collectionName);
  }

  /**
   * Closes the MongoDB client connection and clears cached references
   * to the database and collection.
   *
   * @returns {Promise<void>}
   */
  async close() {
    await instance.mongoClient.close();
    this.db = null;
    this.collection = null;
  }

  /**
   * Inserts multiple documents into the currently selected collection.
   *
   * You must call {@link DB#setCollection} before using this method.
   *
   * @param {Object[]} docs - Array of plain objects to insert.
   * @returns {Promise<number>} The number of documents successfully inserted.
   */
  async createMany(docs) {
    const result = await instance.collection.insertMany(docs);
    return result.insertedCount;
  }
}

/**
 * Shared singleton instance of {@link DB} for use across the application.
 * Call {@link DB#connect} once during startup, then reuse this instance.
 *
 * @type {DB}
 */
export const db = new DB();
