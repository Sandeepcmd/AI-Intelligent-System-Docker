const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Organization = require('../models/Organization');

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

/**
 * POST /api/auth/register
 * Register a new user (and optionally create a new organization)
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, organizationName, organizationId, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    let orgId = organizationId;

    // If creating a new organization
    if (!orgId && organizationName) {
      const org = await Organization.create({ name: organizationName });
      orgId = org._id;
    }

    if (!orgId) {
      return res.status(400).json({ error: 'Organization name or ID is required' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'admin', // first user in org is admin
      organizationId: orgId,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Login with email and password
 */
const login = async (req, res, next) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Strictly strictly format the string input so login queries don't fail due to trailing spaces or casing
    email = email.toString().trim().toLowerCase();
    password = password.toString().trim(); // Ensure no trailing invisible spaces copied from Modals

    // Find user with password field included
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Get current user profile
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('organizationId', 'name');
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/users
 * Get all users in the same organization (admin only)
 */
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ organizationId: req.user.organizationId })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/users
 * Create a new employee within the admin's organization
 */
const createInternalUser = async (req, res, next) => {
  try {
    let { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Aggressively format to prevent ghost characters
    email = email.toString().trim().toLowerCase();
    password = password.toString().trim();
    name = name.toString().trim();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'employee',
      organizationId: req.user.organizationId,
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/auth/users/:id
 * Delete a user from the organization
 */
const deleteUser = async (req, res, next) => {
  try {
    const userToDelete = await User.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!userToDelete) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (userToDelete.role === 'admin' && userToDelete._id.toString() === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own admin account' });
    }

    await User.findByIdAndDelete(userToDelete._id);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, getUsers, createInternalUser, deleteUser };
