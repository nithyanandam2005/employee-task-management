const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ==========================================
// Protect Routes
// Check JWT Token
// ==========================================
const protect = async (req, res, next) => {
  let token;

  // Check Authorization Header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'supersecretjwtkey12345'
      );

      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      });

      // User not found
      if (!req.user) {
        return res.status(401).json({
          message: 'Not authorized, user not found',
        });
      }

      // Go to next middleware/controller
      next();

    } catch (error) {
      console.log(error);

      return res.status(401).json({
        message: 'Not authorized, token failed',
      });
    }
  }

  // No token found
  if (!token) {
    return res.status(401).json({
      message: 'Not authorized, no token',
    });
  }
};

// ==========================================
// Admin Only Access
// ==========================================
const adminOnly = (req, res, next) => {
  if (
    req.user &&
    req.user.role === 'admin'
  ) {
    next();
  } else {
    res.status(403).json({
      message: 'Access denied, Admin only',
    });
  }
};

// ==========================================
// Employee Only Access
// ==========================================
const employeeOnly = (req, res, next) => {
  if (
    req.user &&
    req.user.role === 'employee'
  ) {
    next();
  } else {
    res.status(403).json({
      message: 'Access denied, Employee only',
    });
  }
};

// Export Middleware
module.exports = {
  protect,
  adminOnly,
  employeeOnly,
};