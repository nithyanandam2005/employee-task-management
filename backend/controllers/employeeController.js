const User = require('../models/User');
const Task = require('../models/Task');

// Helper to generate next unique Employee ID (e.g., EMP1001)
const generateEmployeeId = async () => {
  try {
    const employees = await User.findAll({ where: { role: 'employee' } });
    if (employees.length === 0) {
      return 'EMP1001';
    }
    
    // Extract numbers, find the max, and increment
    let maxNum = 1000;
    employees.forEach(emp => {
      if (emp.employeeId) {
        const match = emp.employeeId.match(/^EMP(\d+)$/i);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) {
            maxNum = num;
          }
        }
      }
    });
    
    return `EMP${maxNum + 1}`;
  } catch (error) {
    console.error('Error generating Employee ID:', error);
    return `EMP${Math.floor(1000 + Math.random() * 9000)}`; // Fallback
  }
};

// ==========================================
// EMPLOYEE APIS (Self Operations)
// ==========================================

// @desc    Update employee's own profile
// @route   PUT /api/employee/profile
// @access  Private (Employee only)
const updateOwnProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.fullName = req.body.fullName || user.fullName;
    user.phoneNumber = req.body.phoneNumber !== undefined ? req.body.phoneNumber : user.phoneNumber;
    user.address = req.body.address !== undefined ? req.body.address : user.address;

    // Check unique email if email is being updated
    if (req.body.email && req.body.email.toLowerCase() !== user.email.toLowerCase()) {
      const emailExists = await User.findOne({ where: { email: req.body.email.toLowerCase() } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email is already in use by another user' });
      }
      user.email = req.body.email.toLowerCase();
    }

    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser.id,
      id: updatedUser.id,
      employeeId: updatedUser.employeeId,
      fullName: updatedUser.fullName,
      email: updatedUser.email,
      phoneNumber: updatedUser.phoneNumber,
      address: updatedUser.address,
      role: updatedUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tasks assigned to logged-in employee
// @route   GET /api/employee/tasks
// @access  Private (Employee only)
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      where: { assignedTo: req.user.id },
      include: [
        {
          model: User,
          as: 'assignedEmployee',
          attributes: ['fullName', 'email', 'employeeId', 'id']
        }
      ],
      order: [['createdDate', 'DESC']]
    });

    // Map to include assignedTo as object for frontend compatibility
    const mappedTasks = tasks.map(task => {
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

    res.json(mappedTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task status by employee
// @route   PUT /api/employee/tasks/:id/status
// @access  Private (Employee only)
const updateTaskStatus = async (req, res) => {
  const { status } = req.body;
  const taskId = req.params.id;

  try {
    const validStatuses = ['To Do', 'In Progress', 'Completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid task status' });
    }

    const task = await Task.findByPk(taskId);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Ensure task is assigned to the current logged-in employee
    if (task.assignedTo !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update status of this task' });
    }

    task.status = status;
    const updatedTask = await task.save();

    const populatedTask = await Task.findByPk(updatedTask.id, {
      include: [{ model: User, as: 'assignedEmployee', attributes: ['fullName', 'email', 'employeeId', 'id'] }]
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
    res.status(500).json({ message: error.message });
  }
};


// ==========================================
// ADMIN EMPLOYEE APIS (Admin Operations)
// ==========================================

// @desc    Create a new employee
// @route   POST /api/admin/employees
// @access  Private (Admin only)
const createEmployee = async (req, res) => {
  const { fullName, email, password, phoneNumber, address } = req.body;

  try {
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Please provide full name, email, and password' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check if email unique
    const userExists = await User.findOne({ where: { email: email.toLowerCase() } });
    if (userExists) {
      return res.status(400).json({ message: 'An employee with this email already exists' });
    }

    const employeeId = await generateEmployeeId();

    const employee = await User.create({
      employeeId,
      fullName,
      email: email.toLowerCase(),
      password,
      phoneNumber,
      address,
      role: 'employee',
    });

    res.status(201).json({
      _id: employee.id,
      id: employee.id,
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      email: employee.email,
      phoneNumber: employee.phoneNumber,
      address: employee.address,
      role: employee.role,
      createdDate: employee.createdDate,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all employees
// @route   GET /api/admin/employees
// @access  Private (Admin only)
const getAllEmployees = async (req, res) => {
  try {
    const employees = await User.findAll({
      where: { role: 'employee' },
      attributes: { exclude: ['password'] },
      order: [['createdDate', 'DESC']]
    });

    const mapped = employees.map(emp => {
      const empJson = emp.toJSON();
      empJson._id = empJson.id;
      return empJson;
    });

    res.json(mapped);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get employee by ID
// @route   GET /api/admin/employees/:id
// @access  Private (Admin only)
const getEmployeeById = async (req, res) => {
  try {
    const employee = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] }
    });

    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const empJson = employee.toJSON();
    empJson._id = empJson.id;

    res.json(empJson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update employee information
// @route   PUT /api/admin/employees/:id
// @access  Private (Admin only)
const updateEmployee = async (req, res) => {
  try {
    const employee = await User.findByPk(req.params.id);

    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found' });
    }

    employee.fullName = req.body.fullName || employee.fullName;
    employee.phoneNumber = req.body.phoneNumber !== undefined ? req.body.phoneNumber : employee.phoneNumber;
    employee.address = req.body.address !== undefined ? req.body.address : employee.address;

    // Check unique email if email is being updated
    if (req.body.email && req.body.email.toLowerCase() !== employee.email.toLowerCase()) {
      const emailExists = await User.findOne({ where: { email: req.body.email.toLowerCase() } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email is already in use by another user' });
      }
      employee.email = req.body.email.toLowerCase();
    }

    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
      }
      employee.password = req.body.password;
    }

    const updatedEmployee = await employee.save();

    res.json({
      _id: updatedEmployee.id,
      id: updatedEmployee.id,
      employeeId: updatedEmployee.employeeId,
      fullName: updatedEmployee.fullName,
      email: updatedEmployee.email,
      phoneNumber: updatedEmployee.phoneNumber,
      address: updatedEmployee.address,
      role: updatedEmployee.role,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/admin/employees/:id
// @access  Private (Admin only)
const deleteEmployee = async (req, res) => {
  try {
    const employee = await User.findByPk(req.params.id);

    if (!employee || employee.role !== 'employee') {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Delete all tasks assigned to this employee first
    await Task.destroy({ where: { assignedTo: employee.id } });

    // Delete the employee
    await employee.destroy();

    res.json({ message: 'Employee and their assigned tasks have been deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  updateOwnProfile,
  getMyTasks,
  updateTaskStatus,
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};
