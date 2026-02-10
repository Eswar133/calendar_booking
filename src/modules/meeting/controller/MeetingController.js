const MeetingService = require('../service/MeetingService');

class MeetingController {
  // POST /meetings - Create a new meeting
  async create(req, res) {
    try {
      const { userId, title, description, startTime, endTime } = req.body;

      // Validate required fields
      if (!userId || !title || !startTime || !endTime) {
        return res.status(400).json({
          success: false,
          message: 'userId, title, startTime, and endTime are required'
        });
      }

      // Parse userId to integer
      const userIdInt = parseInt(userId);
      if (isNaN(userIdInt)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid userId'
        });
      }

      const result = await MeetingService.createMeeting(
        userIdInt,
        title,
        description,
        startTime,
        endTime
      );

      return res.status(result.statusCode).json(result);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  // GET /meetings/:id - Get meeting by ID
  async getById(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid meeting ID'
        });
      }

      const result = await MeetingService.getMeetingById(id);

      return res.status(result.statusCode).json(result);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  // GET /meetings - Get all meetings with optional filters
  async getAll(req, res) {
    try {
      const { userId, startDate, endDate } = req.query;

      const filters = {};
      if (userId) filters.userId = parseInt(userId);
      if (startDate) filters.startDate = startDate;
      if (endDate) filters.endDate = endDate;

      const result = await MeetingService.getAllMeetings(filters);

      return res.status(result.statusCode).json(result);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  // PUT /meetings/:id - Update a meeting
  async update(req, res) {
    try {
      const { id } = req.params;
      const { title, description, startTime, endTime } = req.body;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid meeting ID'
        });
      }

      // Prepare update data (only update fields that were provided)
      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (startTime !== undefined) updateData.startTime = startTime;
      if (endTime !== undefined) updateData.endTime = endTime;

      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'At least one field must be provided for update'
        });
      }

      const result = await MeetingService.updateMeeting(id, updateData);

      return res.status(result.statusCode).json(result);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }

  // DELETE /meetings/:id - Delete a meeting
  async delete(req, res) {
    try {
      const { id } = req.params;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid meeting ID'
        });
      }

      const result = await MeetingService.deleteMeeting(id);

      return res.status(result.statusCode).json(result);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
}

module.exports = new MeetingController();
