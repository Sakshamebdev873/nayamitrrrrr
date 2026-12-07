import dns from 'node:dns';
import mongoose from 'mongoose';
import app from './app.js';
import config from './config.js';

// Some local DNS resolvers cannot look up the SRV records that mongodb+srv://
// connection strings need, so resolve through Google's public DNS instead.
dns.setServers(['8.8.8.8', '8.8.4.4']);

async function start() {
  if (!config.mongoUrl) {
    console.error('MONGO_URL is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(config.mongoUrl);
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  }

  app.listen(config.port, () => console.log(`Server is listening on port ${config.port}`));
}

start();
