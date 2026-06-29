const express = require('express');
const router = express.Router();
const {
  updateOwnProfile,
  getMyTasks,
  updateTaskStatus,
} = require('../controllers/employeeController');
const { getTaskById } = require('../controllers/taskController');
const { protect, employeeOnly } = require('../middleware/authMiddleware');

// Protect all employee routes
router.use(protect);
router.use(employeeOnly);

router.put('/profile', updateOwnProfile);
router.get('/tasks', getMyTasks);
router.get('/tasks/:id', getTaskById);
router.put('/tasks/:id/status', updateTaskStatus);

module.exports = router;
