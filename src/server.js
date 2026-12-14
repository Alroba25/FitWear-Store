require('dotenv').config();

const http = require('http');
const app = require('./app');
const connectDB = require('./config/database');
const { initSocketServer } = require('./config/socket');
const Notification = require('./modules/notifications/notification.model');
const NotificationOutbox = require('./modules/notifications/notificationOutbox.model');
const {
  startOutboxWorker,
} = require('./modules/notifications/notificationOutbox.service');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await Notification.ensureNotificationIndexes();
    await NotificationOutbox.createIndexes();
    startOutboxWorker();

    const httpServer = http.createServer(app);
    initSocketServer(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`FitWear server running on http://localhost:${PORT}`);
    });

    httpServer.on('error', (error) => {
      console.error(`Server startup error: ${error.message}`);
      process.exit(1);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
