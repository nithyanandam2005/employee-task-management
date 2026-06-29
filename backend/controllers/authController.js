const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Function to create JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id }, // Payload
    process.env.JWT_SECRET || 'supersecretjwtkey12345', // Secret key
    {
      expiresIn: '30d', // Token valid for 30 days
    }
  );
};

// ==========================================
// Login User
// POST /api/auth/login
// Public Route
// ==========================================
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password',
      });
    }

    // Sequelize syntax: find by email
    const user = await User.findOne({ 
      where: { email: email.toLowerCase() } 
    });

    // Check if user exists and password is correct
    if (user && (await user.matchPassword(password))) {
      // Send user details with JWT token. Aliasing user.id as _id for frontend compatibility.
      return res.json({
        _id: user.id, 
        id: user.id,
        employeeId: user.employeeId,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        address: user.address,
        role: user.role,
        token: generateToken(user.id),
      });
    }

    // Invalid credentials
    return res.status(401).json({
      message: 'Invalid email or password',
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// ==========================================
// Get Logged-In User Details
// GET /api/auth/me
// Private Route
// ==========================================
const getMe = async (req, res) => {
  try {
    // Find logged-in user using ID from token. Exclude password attribute.
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (user) {
      // Return user details, appending _id for frontend compatibility
      const userData = user.toJSON();
      userData._id = user.id;
      return res.json(userData);
    }

    return res.status(404).json({
      message: 'User not found',
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  loginUser,
  getMe,
};