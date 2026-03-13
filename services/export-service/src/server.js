require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const exportRoutes = require('./routes/export.routes');
const errorHandler = require('./middlewares/error.middleware');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    status: 'up',
    service: 'export-service',
    uptime: process.uptime(),
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.send('Export Service Running 🚀 - Quản lý xuất kho');
});

app.use('/exports', exportRoutes);

// Global error handler
app.use(errorHandler);

// Kết nối DB
const PORT = process.env.PORT || 4003; // Port khác, ví dụ 4003
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/export-service';

mongoose
  .connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10
  })
  .then(() => {
    console.log('🚀 MongoDB connected successfully');
    startServer();
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

// Hàm khởi động server
function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`Export Service running on port ${PORT} | Environment: ${process.env.NODE_ENV || 'development'}`);
  });

  // Graceful shutdown
  const gracefulShutdown = () => {
    console.log('Received shutdown signal. Closing server...');
    server.close(() => {
      console.log('HTTP server closed.');
      mongoose.connection.close(false, () => {
        console.log('MongoDB connection closed.');
        process.exit(0);
      });
    });
  };

  process.on('SIGTERM', gracefulShutdown);
  process.on('SIGINT', gracefulShutdown);
}