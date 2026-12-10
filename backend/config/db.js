const mongoose = require('mongoose');

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const mongoUri =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/canteen_preorder_db';

  const connectOptions = {};
  try {
    const parsed = new URL(mongoUri);
    if (!parsed.pathname || parsed.pathname === '/') {
      connectOptions.dbName = 'canteen_preorder_db';
    }
  } catch {
    connectOptions.dbName = 'canteen_preorder_db';
  }

  try {
    const conn = await mongoose.connect(mongoUri, connectOptions);
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    if (process.env.VERCEL) {
      throw error;
    }
    process.exit(1);
  }
};

module.exports = connectDB;
