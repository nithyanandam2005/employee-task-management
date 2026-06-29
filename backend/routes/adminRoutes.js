const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Controllers
const {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');

const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');

// Secure all admin routes
router.use(protect);
router.use(adminOnly);

// ==========================================
// ADMIN EMPLOYEE CRUD ROUTES
// ==========================================
router.route('/employees')
  .post(createEmployee)
  .get(getAllEmployees);

router.route('/employees/:id')
  .get(getEmployeeById)
  .put(updateEmployee)
  .delete(deleteEmployee);

// ==========================================
// ADMIN TASK CRUD ROUTES
// ==========================================
router.route('/tasks')
  .post(createTask)
  .get(getAllTasks);

router.route('/tasks/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;
