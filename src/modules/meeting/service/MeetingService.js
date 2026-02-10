const Meeting = require('../model/Meeting');
const User = require('../../user/model/User');

class MeetingService {
  /**
   * Check if there are any conflicting meetings for a user
   * Two meetings conflict if:
   * existing.startTime < new.endTime AND existing.endTime > new.startTime
   */
  async checkConflict(userId, startTime, endTime, meetingId = null) {
    try {
      // Build the query to find conflicting meetings
      let query = {
        userId: userId,
        // Condition: existing.startTime < new.endTime
        startTime: {
          [require('sequelize').Op.lt]: endTime
        },
        // Condition: existing.endTime > new.startTime
        endTime: {
          [require('sequelize').Op.gt]: startTime
        }
      };

      // If updating a meeting, exclude the current meeting from conflict check
      if (meetingId) {
        query.id = {
          [require('sequelize').Op.ne]: meetingId
        };
      }

      const conflictingMeeting = await Meeting.findOne({ where: query });
      return conflictingMeeting ? true : false;
    } catch (error) {
      throw new Error(`Error checking conflict: ${error.message}`);
    }
  }

  /**
   * Validate meeting data before creating/updating
   */
  validateMeetingData(title, startTime, endTime) {
    // Check all required fields are present
    if (!title || !startTime || !endTime) {
      return {
        valid: false,
        error: 'Title, startTime, and endTime are required'
      };
    }

    // Check startTime is a valid date
    if (isNaN(new Date(startTime).getTime())) {
      return {
        valid: false,
        error: 'Invalid startTime format'
      };
    }

    // Check endTime is a valid date
    if (isNaN(new Date(endTime).getTime())) {
      return {
        valid: false,
        error: 'Invalid endTime format'
      };
    }

    // Critical validation: startTime must be before endTime
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      return {
        valid: false,
        error: 'startTime must be before endTime'
      };
    }

    return { valid: true };
  }

  // Create a new meeting
  async createMeeting(userId, title, description, startTime, endTime) {
    try {
      // First validate the input
      const validation = this.validateMeetingData(title, startTime, endTime);
      if (!validation.valid) {
        return {
          success: false,
          statusCode: 400,
          message: validation.error
        };
      }

      // Check if user exists
      const user = await User.findByPk(userId);
      if (!user) {
        return {
          success: false,
          statusCode: 404,
          message: 'User not found'
        };
      }

      // Check for time conflicts
      const hasConflict = await this.checkConflict(userId, startTime, endTime);
      if (hasConflict) {
        return {
          success: false,
          statusCode: 400,
          message: 'Time slot already booked'
        };
      }

      // Create the meeting
      const meeting = await Meeting.create({
        userId,
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime)
      });

      return {
        success: true,
        statusCode: 201,
        data: meeting,
        message: 'Meeting created successfully'
      };
    } catch (error) {
      return {
        success: false,
        statusCode: 500,
        message: error.message,
        error: error
      };
    }
  }

  // Get meeting by ID
  async getMeetingById(meetingId) {
    try {
      const meeting = await Meeting.findByPk(meetingId, {
        include: [{
          model: User,
          attributes: ['id', 'name', 'email']
        }]
      });

      if (!meeting) {
        return {
          success: false,
          statusCode: 404,
          message: 'Meeting not found'
        };
      }

      return {
        success: true,
        statusCode: 200,
        data: meeting,
        message: 'Meeting retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        statusCode: 500,
        message: error.message,
        error: error
      };
    }
  }

  // Get all meetings with optional filters
  async getAllMeetings(filters = {}) {
    try {
      let query = {};

      // Filter by userId if provided
      if (filters.userId) {
        query.userId = filters.userId;
      }

      // Filter by date range if provided
      if (filters.startDate && filters.endDate) {
        query.startTime = {
          [require('sequelize').Op.gte]: new Date(filters.startDate)
        };
        query.endTime = {
          [require('sequelize').Op.lte]: new Date(filters.endDate)
        };
      }

      const meetings = await Meeting.findAll({
        where: query,
        include: [{
          model: User,
          attributes: ['id', 'name', 'email']
        }],
        order: [['startTime', 'ASC']]
      });

      return {
        success: true,
        statusCode: 200,
        data: meetings,
        message: 'Meetings retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        statusCode: 500,
        message: error.message,
        error: error
      };
    }
  }

  // Update a meeting
  async updateMeeting(meetingId, updateData) {
    try {
      // Find the meeting
      const meeting = await Meeting.findByPk(meetingId);
      if (!meeting) {
        return {
          success: false,
          statusCode: 404,
          message: 'Meeting not found'
        };
      }

      // If times are being updated, validate them
      if (updateData.startTime && updateData.endTime) {
        const validation = this.validateMeetingData(
          updateData.title || meeting.title,
          updateData.startTime,
          updateData.endTime
        );

        if (!validation.valid) {
          return {
            success: false,
            statusCode: 400,
            message: validation.error
          };
        }

        // Check for conflicts (excluding current meeting)
        const hasConflict = await this.checkConflict(
          meeting.userId,
          updateData.startTime,
          updateData.endTime,
          meetingId
        );

        if (hasConflict) {
          return {
            success: false,
            statusCode: 400,
            message: 'Time slot already booked'
          };
        }
      }

      // Update the meeting
      const updatedMeeting = await meeting.update(updateData);

      return {
        success: true,
        statusCode: 200,
        data: updatedMeeting,
        message: 'Meeting updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        statusCode: 500,
        message: error.message,
        error: error
      };
    }
  }

  // Delete a meeting
  async deleteMeeting(meetingId) {
    try {
      const meeting = await Meeting.findByPk(meetingId);
      if (!meeting) {
        return {
          success: false,
          statusCode: 404,
          message: 'Meeting not found'
        };
      }

      await meeting.destroy();

      return {
        success: true,
        statusCode: 200,
        message: 'Meeting deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        statusCode: 500,
        message: error.message,
        error: error
      };
    }
  }
}

module.exports = new MeetingService();
