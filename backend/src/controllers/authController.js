import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Tenant from '../models/Tenant.js';
import { AppError } from '../middleware/errorHandler.js';

// Generate JWT Token
const generateToken = (userId, tenantId, roles) => {
  return jwt.sign(
    { userId, tenantId, roles },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// @desc    Register new company & admin
// @route   POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const { companyName, email, password, name } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError('User already exists', 400));
    }
    
    // Create tenant (company)
    const tenant = await Tenant.create({
      name: companyName,
      email,
      settings: { currency: 'USD', dateFormat: 'MM/DD/YYYY', timezone: 'UTC' }
    });
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create admin user
    const user = await User.create({
      tenantId: tenant._id,
      name: name || 'Admin',
      email,
      password: hashedPassword,
      roles: ['ADMIN']
    });
    
    // Generate token
    const token = generateToken(user._id, tenant._id, user.roles);
    
    res.status(201).json({
      success: true,
      data: { token, user: { id: user._id, email: user.email, roles: user.roles } }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return next(new AppError('Invalid credentials', 401));
    }
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(new AppError('Invalid credentials', 401));
    }
    
    // Update last login
    user.lastLogin = new Date();
    await user.save();
    
    // Generate token
    const token = generateToken(user._id, user.tenantId, user.roles);
    
    res.json({
      success: true,
      data: { token, user: { id: user._id, email: user.email, roles: user.roles } }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
