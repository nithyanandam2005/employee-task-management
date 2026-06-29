const Task = require('../models/Task');
const User = require('../models/User');

// Generate next Task ID (TSK1001, TSK1002, ...)
const generateTaskId = async () => {
  try {
    const tasks = await Task.findAll({});

    if (tasks.length === 0) {
      return 'TSK1001';
    }

    let maxNumber = 1000;

    tasks.forEach((task) => {
      if (task.taskId) {
        const match = task.taskId.match(/^TSK(\d+)$/i);

        if (match) {
          const number = parseInt(match[1], 10);

          if (number > maxNumber) {
            maxNumber = number;
          }
        }
      }
    });

    return `TSK${maxNumber + 1}`;
  } catch (error) {
    console.log('Error generating Task ID:', error);
    // Backup Task ID
    return `TSK${Math.floor(1000 + Math.random() * 9000)}`;
  }
};

// ==========================================
// Create Task
// POST /api/admin/tasks
// ==========================================
const createTask = async (req, res) => {
  const {
    title,
    description,
    priority,
    status,
    assignedTo,
    dueDate,
  } = req.body;

  try {
    // Check required fields
    if (!title || !description || !assignedTo || !dueDate) {
      return res.status(400).json({
        message: 'Please fill all required fields',
      });
    }

    // Check employee exists
    const employee = await User.findByPk(assignedTo);

    if (!employee || employee.role !== 'employee') {
      return res.status(400).json({
        message: 'Assigned employee does not exist',
      });
    }

    // Generate Task ID
    const taskId = await generateTaskId();

    // Create task
    const task = await Task.create({
      taskId,
      title,
      description,
      priority: priority || 'Medium',
      status: status || 'To Do',
      assignedTo,
      dueDate,
    });

    // Get employee details
    const populatedTask = await Task.findByPk(task.id, {
      include: [
        {
          model: User,
          as: 'assignedEmployee',
          attributes: ['fullName', 'email', 'employeeId', 'id']
        }
      ]
    });

    const taskJson = populatedTask.toJSON();
    taskJson._id = taskJson.id;
    taskJson.assignedTo = taskJson.assignedEmployee ? {
      _id: taskJson.assignedEmployee.id,
      id: taskJson.assignedEmployee.id,
      fullName: taskJson.assignedEmployee.fullName,
      email: taskJson.assignedEmployee.email,
      employeeId: taskJson.assignedEmployee.employeeId
    } : null;
    delete taskJson.assignedEmployee;

    res.status(201).json(taskJson);
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map((err) => err.message);
      return res.status(400).json({
        message: messages.join(', '),
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
};

// ==========================================
// Get All Tasks
// GET /api/admin/tasks
// ==========================================
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      include: [
        {
          model: User,
          as: 'assignedEmployee',
          attributes: ['fullName', 'email', 'employeeId', 'id']
        }
      ],
      order: [['createdDate', 'DESC']]
    });

    const mapped = tasks.map(task => {
      const taskJson = task.toJSON();
      taskJson._id = taskJson.id;
      taskJson.assignedTo = taskJson.assignedEmployee ? {
        _id: taskJson.assignedEmployee.id,
        id: taskJson.assignedEmployee.id,
        fullName: taskJson.assignedEmployee.fullName,
        email: taskJson.assignedEmployee.email,
        employeeId: taskJson.assignedEmployee.employeeId
      } : null;
      delete taskJson.assignedEmployee;
      return taskJson;
    });

    res.json(mapped);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ==========================================
// Get Task By ID
// GET /api/admin/tasks/:id
// ==========================================
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'assignedEmployee',
          attributes: ['fullName', 'email', 'employeeId', 'id']
        }
      ]
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      });
    }

    // Employee can view only their own task
    if (req.user.role === 'employee' && task.assignedTo !== req.user.id) {
      return res.status(403).json({
        message: 'Access denied',
      });
    }

    const taskJson = task.toJSON();
    taskJson._id = taskJson.id;
    taskJson.assignedTo = taskJson.assignedEmployee ? {
      _id: taskJson.assignedEmployee.id,
      id: taskJson.assignedEmployee.id,
      fullName: taskJson.assignedEmployee.fullName,
      email: taskJson.assignedEmployee.email,
      employeeId: taskJson.assignedEmployee.employeeId
    } : null;
    delete taskJson.assignedEmployee;

    res.json(taskJson);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// ==========================================
// Update Task
// PUT /api/admin/tasks/:id
// ==========================================
const updateTask = async (req, res) => {
  const {
    title,
    description,
    priority,
    status,
    assignedTo,
    dueDate,
  } = req.body;

  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      });
    }

    // Check new employee
    if (assignedTo && assignedTo !== task.assignedTo) {
      const employee = await User.findByPk(assignedTo);

      if (!employee || employee.role !== 'employee') {
        return res.status(400).json({
          message: 'Assigned employee does not exist',
        });
      }

      task.assignedTo = assignedTo;
    }

    task.title = title !== undefined ? title : task.title;
    task.description = description !== undefined ? description : task.description;
    task.priority = priority !== undefined ? priority : task.priority;
    task.status = status !== undefined ? status : task.status;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;

    const updatedTask = await task.save();

    const populatedTask = await Task.findByPk(updatedTask.id, {
      include: [
        {
          model: User,
          as: 'assignedEmployee',
          attributes: ['fullName', 'email', 'employeeId', 'id']
        }
      ]
    });

    const taskJson = populatedTask.toJSON();
    taskJson._id = taskJson.id;
    taskJson.assignedTo = taskJson.assignedEmployee ? {
      _id: taskJson.assignedEmployee.id,
      id: taskJson.assignedEmployee.id,
      fullName: taskJson.assignedEmployee.fullName,
      email: taskJson.assignedEmployee.email,
      employeeId: taskJson.assignedEmployee.employeeId
    } : null;
    delete taskJson.assignedEmployee;

    res.json(taskJson);
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors.map((err) => err.message);
      return res.status(400).json({
        message: messages.join(', '),
      });
    }

    res.status(500).json({
      message: error.message,
    });
  }
};

// ==========================================
// Delete Task
// DELETE /api/admin/tasks/:id
// ==========================================
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found',
      });
    }

    await task.destroy();

    res.json({
      message: 'Task deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};