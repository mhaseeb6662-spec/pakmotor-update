const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.warn(`🔒 AUTH FAIL [${req.method} ${req.path}]: Token header nahi mila`);
      return res.status(401).json({ success: false, message: 'Token nahi mila', data: null });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password -otp -otpExpiry');
    if (!user) {
      console.warn(`🔒 AUTH FAIL [${req.method} ${req.path}]: User DB mein nahi mila, id=${decoded.id}`);
      return res.status(401).json({ success: false, message: 'User nahi mila', data: null });
    }

    req.user = user;
    next();
  } catch (error) {
    console.warn(`🔒 AUTH FAIL [${req.method} ${req.path}]: Token invalid - ${error.message}`);
    return res.status(401).json({ success: false, message: 'Token invalid hai', data: null });
  }
};

module.exports = authMiddleware;
