const express = require('express');
const router = express.Router();
const UserController = require('../controller/UserController');

// POST /users - Create a new user
router.post('/', UserController.create.bind(UserController));

// GET /users/:id - Get user by ID
router.get('/:id', UserController.getById.bind(UserController));

// GET /users - Get all users
router.get('/', UserController.getAll.bind(UserController));

module.exports = router;
