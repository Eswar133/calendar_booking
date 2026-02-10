const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db');
const User = require('../../user/model/User');

// Define Meeting model for storing meeting information
// Each meeting belongs to a user and has a start and end time
const Meeting = sequelize.define('Meeting', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Start time of the meeting (stored as ISO string or timestamp)
  startTime: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: true
    }
  },
  // End time of the meeting (must be after start time)
  endTime: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: true
    }
  }
}, {
  tableName: 'meetings',
  timestamps: true,
  underscored: true,
  // Add indexes for efficient querying during conflict detection
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['start_time', 'end_time']
    }
  ]
});

// Setup association: User has many Meetings
User.hasMany(Meeting, {
  foreignKey: 'userId',
  onDelete: 'CASCADE'
});

// Meeting belongs to User
Meeting.belongsTo(User, {
  foreignKey: 'userId'
});

module.exports = Meeting;
