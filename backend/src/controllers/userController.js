import User from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ tenantId: req.tenantId }).select('-password');
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findOne({ _id: req.params.id, tenantId: req.tenantId }).select('-password');
    if (!user) return next(new AppError('User not found', 404));
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { email, password, name, roles } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return next(new AppError('User already exists', 400));
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      tenantId: req.tenantId,
      email,
      password: hashedPassword,
      name,
      roles: roles || ['EMPLOYEE']
    });
    
    res.status(201).json({ success: true, data: { id: user._id, email, name, roles: user.roles } });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true, runValidators: true }
    ).select('-password');
    if (!user) return next(new AppError('User not found', 404));
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    if (!user) return next(new AppError('User not found', 404));
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

export const updateUserRoles = async (req, res, next) => {
  try {
    const { roles } = req.body;
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { roles },
      { new: true }
    ).select('-password');
    if (!user) return next(new AppError('User not found', 404));
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
