const User = require('../model/User');

class UserService {
  // Create a new user
  async createUser(name, email, phone) {
    try {
      // Check if user with this email already exists
      const existingUser = await User.findOne({ where: { email } });
      
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Create the user
      const user = await User.create({
        name,
        email,
        phone
      });

      return {
        success: true,
        data: user,
        message: 'User created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // Get user by ID
  async getUserById(userId) {
    try {
      const user = await User.findByPk(userId, {
        include: ['Meetings'] // Include associated meetings
      });

      if (!user) {
        throw new Error('User not found');
      }

      return {
        success: true,
        data: user,
        message: 'User retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }

  // Get all users
  async getAllUsers() {
    try {
      const users = await User.findAll({
        include: ['Meetings']
      });

      return {
        success: true,
        data: users,
        message: 'Users retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error
      };
    }
  }
}

module.exports = new UserService();
