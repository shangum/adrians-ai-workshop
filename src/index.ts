import dotenv from 'dotenv';
// Load env at the very top before other imports
dotenv.config();

import app from './app';
import { config } from './config/config';

const port = config.PORT;

// Start Server
const server = app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
});

// Handle graceful shutdown and errors
process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server interrupted');
    process.exit(0);
  });
});

