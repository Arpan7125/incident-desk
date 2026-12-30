import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/incident-desk',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  // Public demo: every visitor works on a private copy of the sample data.
  demo: process.env.DEMO_MODE === 'true',
};
