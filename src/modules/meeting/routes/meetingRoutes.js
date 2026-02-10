const express = require('express');
const router = express.Router();
const MeetingController = require('../controller/MeetingController');

// POST /meetings - Create a new meeting
router.post('/', MeetingController.create.bind(MeetingController));

// GET /meetings/:id - Get meeting by ID
router.get('/:id', MeetingController.getById.bind(MeetingController));

// GET /meetings - Get all meetings (with optional filters)
router.get('/', MeetingController.getAll.bind(MeetingController));

// PUT /meetings/:id - Update a meeting
router.put('/:id', MeetingController.update.bind(MeetingController));

// DELETE /meetings/:id - Delete a meeting
router.delete('/:id', MeetingController.delete.bind(MeetingController));

module.exports = router;
