const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db');

// Define User model for storing user information
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100]
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: [7, 15]
    }
  }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true
});

module.exports = User;
