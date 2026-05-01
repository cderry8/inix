require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { connectDb } = require('./config/db');
const { initSocket } = require('./services/socket');

const PORT = Number(process.env.PORT) || 4000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inix';

async function main() {
  if (!process.env.JWT_ACCESS_SECRET || !process.env.JWT_REFRESH_SECRET) {
    console.warn('Set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET in .env');
  }
  await connectDb(MONGODB_URI);
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
      credentials: true,
    },
  });
  initSocket(io);
  app.set('io', io);

  server.listen(PORT, () => {
    console.log(`API + Socket listening on ${PORT}`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
