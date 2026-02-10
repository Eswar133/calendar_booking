const { Sequelize } = require('sequelize');
const config = require('./database');

// Get environment (defaults to development)
const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Initialize Sequelize connection
const sequelize = new Sequelize(dbConfig);

// Test the connection
const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, initializeDatabase };
