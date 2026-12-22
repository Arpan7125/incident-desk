import mongoose from 'mongoose';

export async function connectDatabase(uri) {
  // Fail after 5 seconds instead of the 30 second default, so a missing
  // database shows up as a clear startup error.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}
