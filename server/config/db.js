const dns = require('dns');
const mongoose = require('mongoose');

// Some local routers refuse Node's SRV DNS lookup for MongoDB Atlas.
if (!process.env.RENDER) dns.setServers(['8.8.8.8', '1.1.1.1']);

async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing in server/.env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
}

module.exports = connectDB;
