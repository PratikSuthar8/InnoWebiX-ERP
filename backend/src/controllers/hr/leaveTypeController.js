import LeaveType from '../../models/LeaveType.js';

export const createLeaveType = async (req, res, next) => {
  try {
    const leaveType = await LeaveType.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: leaveType });
  } catch (error) { next(error); }
};

export const getLeaveTypes = async (req, res, next) => {
  try {
    const leaveTypes = await LeaveType.find({ tenantId: req.tenantId, isActive: true });
    res.json({ success: true, data: leaveTypes });
  } catch (error) { next(error); }
};

export const updateLeaveType = async (req, res, next) => {
  try {
    const leaveType = await LeaveType.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    res.json({ success: true, data: leaveType });
  } catch (error) { next(error); }
};

export const deleteLeaveType = async (req, res, next) => {
  try {
    await LeaveType.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    res.json({ success: true, message: 'Leave type deleted' });
  } catch (error) { next(error); }
};
