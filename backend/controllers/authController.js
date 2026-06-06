const asyncHandler = require('express-async-handler');
const User = require('../models/userModel.js');
const generateToken = require('../utils/generateToken.js');
const { logAudit } = require('../middleware/authMiddleware');

// Login
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    res.status(400).json({ message: "Incorrect Email" });
    return;
  }

  if (!user.isActive) {
    res.status(403).json({ message: "Account is disabled" });
    return;
  }

  if (await user.matchPassword(password)) {
    await logAudit(user._id, user.name, user.role, 'LOGIN', 'auth', {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });
    
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
      token: generateToken(user._id)
    });
  } else {
    res.status(400).json({ message: "Incorrect password" });
  }
});

// Register
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, branch, classes, subjects, phone, address } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400).json({ message: 'User already exists' });
    return;
  }

  const allowedRoles = ['Admin', 'Accountant', 'Librarian', 'Teacher', 'Director/Principle', 'Secretary'];

  if (!allowedRoles.includes(role)) {
    res.status(400).json({ message: 'Invalid role' });
    return;
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    branch,
    classes,
    subjects,
    phone,
    address
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
});

// Admin: Get all users
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password -twoFactorSecret');
  res.json(users);
});

// Admin: Get user by ID
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password -twoFactorSecret');
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Admin: Update user
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  user.role = req.body.role || user.role;
  user.isActive = req.body.isActive !== undefined ? req.body.isActive : user.isActive;
  user.branch = req.body.branch || user.branch;
  user.classes = req.body.classes || user.classes;
  user.subjects = req.body.subjects || user.subjects;
  user.phone = req.body.phone || user.phone;
  user.address = req.body.address || user.address;

  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  await logAudit(req.user._id, req.user.name, req.user.role, 'UPDATE_USER', 'auth', {
    targetUserId: user._id,
    changes: req.body
  });

  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    isActive: updatedUser.isActive,
    branch: updatedUser.branch,
    classes: updatedUser.classes,
    subjects: updatedUser.subjects
  });
});

// Admin: Delete user (soft delete)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  user.isActive = false;
  await user.save();

  await logAudit(req.user._id, req.user.name, req.user.role, 'DELETE_USER', 'auth', {
    targetUserId: user._id,
    targetUserName: user.name
  });

  res.json({ message: 'User disabled successfully' });
});

// Enable 2FA
const enableTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  user.twoFactorEnabled = true;
  await user.save();

  await logAudit(user._id, user.name, user.role, 'ENABLE_2FA', 'auth', {});

  res.json({ message: 'Two-factor authentication enabled', twoFactorEnabled: true });
});

// Disable 2FA
const disableTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  user.twoFactorEnabled = false;
  await user.save();

  await logAudit(user._id, user.name, user.role, 'DISABLE_2FA', 'auth', {});

  res.json({ message: 'Two-factor authentication disabled', twoFactorEnabled: false });
});

module.exports = {
  loginUser,
  registerUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  enableTwoFactor,
  disableTwoFactor
};