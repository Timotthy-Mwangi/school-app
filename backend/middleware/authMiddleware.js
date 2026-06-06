const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const AuditTrail = require('../models/auditTrailModel');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(404).json({ message: 'User not found' });
      }

      next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({ message: 'Not authorized, token invalid' });
      }
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Not authorized, token expired' });
      }
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const authorize = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access Denied' });
    }
    next();
  };
};

const require2FA = (req, res, next) => {
  const user = req.user;
  const twoFactorRoles = ['Admin', 'Director/Principle', 'Accountant'];
  
  if (twoFactorRoles.includes(user.role)) {
    if (!user.twoFactorEnabled) {
      return res.status(403).json({ 
        message: 'Two-factor authentication required for this role',
        requireTwoFactor: true 
      });
    }
  }
  next();
};

const logAudit = async (userId, userName, userRole, action, module, details = null) => {
  try {
    await AuditTrail.create({
      userId,
      userName,
      userRole,
      action,
      module,
      details,
      ipAddress: details?.ipAddress || null,
      userAgent: details?.userAgent || null
    });
  } catch (error) {
    console.error('Audit log error:', error);
  }
};

module.exports = { protect, authorize, require2FA, logAudit };