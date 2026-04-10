import LeaveRequest from '../../models/LeaveRequest.js';

export const createLeaveRequest = async (req, res, next) => {
  try {
    const { employeeId, leaveTypeId, startDate, endDate, reason } = req.body;
    
    const leaveRequest = await LeaveRequest.create({
      tenantId: req.tenantId,
      employeeId,
      leaveTypeId,
      startDate,
      endDate,
      reason,
      status: 'Pending'
    });
    
    res.status(201).json({ success: true, data: leaveRequest });
  } catch (error) { next(error); }
};

export const getLeaveRequests = async (req, res, next) => {
  try {
    const { status, employeeId } = req.query;
    const query = { tenantId: req.tenantId };
    if (status) query.status = status;
    if (employeeId) query.employeeId = employeeId;
    
    const requests = await LeaveRequest.find(query)
      .populate('employeeId', 'name employeeId')
      .populate('leaveTypeId', 'name')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: requests });
  } catch (error) { next(error); }
};

export const getLeaveRequest = async (req, res, next) => {
  try {
    const request = await LeaveRequest.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('employeeId', 'name employeeId')
      .populate('leaveTypeId', 'name');
    if (!request) return res.status(404).json({ success: false, message: 'Leave request not found' });
    res.json({ success: true, data: request });
  } catch (error) { next(error); }
};

export const approveLeaveRequest = async (req, res, next) => {
  try {
    const request = await LeaveRequest.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { status: 'Approved', approvedBy: req.user.userId, approvedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: request });
  } catch (error) { next(error); }
};

export const rejectLeaveRequest = async (req, res, next) => {
  try {
    const request = await LeaveRequest.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { status: 'Rejected', approvedBy: req.user.userId, approvedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, data: request });
  } catch (error) { next(error); }
};

export const cancelLeaveRequest = async (req, res, next) => {
  try {
    const request = await LeaveRequest.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { status: 'Cancelled' },
      { new: true }
    );
    res.json({ success: true, data: request });
  } catch (error) { next(error); }
};
