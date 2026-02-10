require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { sequelize, initializeDatabase } = require('./config/db');

// Import routes
const userRoutes = require('./modules/user/routes/userRoutes');
const meetingRoutes = require('./modules/meeting/routes/meetingRoutes');

// Import middleware
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// Middleware: Parse JSON bodies
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public folder
app.use(express.static('public'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running'
  });
});

// API Routes
app.use('/users', userRoutes);
app.use('/meetings', meetingRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    // Initialize database
    await initializeDatabase();

    // Sync database models
    await sequelize.sync({ alter: true });
    console.log('✅ Database synchronized');

    // Start Express server
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
      console.log(`📍 Users API: http://localhost:${PORT}/users`);
      console.log(`📍 Meetings API: http://localhost:${PORT}/meetings`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
