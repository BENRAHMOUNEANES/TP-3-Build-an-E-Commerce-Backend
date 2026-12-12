/**
 * Database Connection Configuration
 * Module: ENSTA WAMD - TD-TP 3
 * 
 * Connects Mongoose to MongoDB (local Community Server or MongoDB Atlas).
 * If a local MongoDB daemon is not running during development or automated tests,
 * an in-memory MongoDB instance is dynamically started as a zero-config fallback.
 */

const dns = require('dns');
const mongoose = require('mongoose');

let mongoMemoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dztech_ecommerce';
  const isRemoteOrProd =
    process.env.NODE_ENV === 'production' || uri.startsWith('mongodb+srv://');
  const connectOpts = {
    serverSelectionTimeoutMS: isRemoteOrProd ? 10000 : 2000
  };

  try {
    // Attempt standard connection to specified MONGODB_URI
    const conn = await mongoose.connect(uri, connectOpts);
    console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    // Fallback for local/ISP DNS resolvers on Windows that reject SRV lookups for Atlas
    if (uri.startsWith('mongodb+srv://') && /querySrv/i.test(err.message)) {
      console.warn(`[MongoDB] SRV DNS lookup failed (${err.message}). Retrying with public DNS (8.8.8.8, 1.1.1.1)...`);
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(uri, connectOpts);
        console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      } catch (retryErr) {
        err = retryErr;
      }
    }

    // In dev or test environments, if external connection failed, use MongoMemoryServer
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[MongoDB] Could not connect to external MongoDB at ${uri} (${err.message}).`);
      console.log('[MongoDB] Starting embedded in-memory MongoDB instance for development/testing...');

      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        mongoMemoryServer = await MongoMemoryServer.create();
        const memoryUri = mongoMemoryServer.getUri();

        const conn = await mongoose.connect(memoryUri);
        console.log(`[MongoDB] Embedded in-memory database ready at: ${memoryUri}`);
        return conn;
      } catch (memErr) {
        console.error('[MongoDB] Failed to start in-memory MongoDB instance:', memErr.message);
        throw memErr;
      }
    }

    console.error(`[MongoDB] Fatal connection error: ${err.message}`);
    throw err;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
      mongoMemoryServer = null;
    }
    console.log('[MongoDB] Database connection closed.');
  } catch (err) {
    console.error('[MongoDB] Error during disconnect:', err.message);
  }
};

module.exports = {
  connectDB,
  disconnectDB
};

