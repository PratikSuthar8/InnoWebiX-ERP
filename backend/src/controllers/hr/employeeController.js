import Employee from '../../models/Employee.js';

export const createEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: employee });
  } catch (error) { next(error); }
};

export const getEmployees = async (req, res, next) => {
  try {
    const { department, status } = req.query;
    const query = { tenantId: req.tenantId };
    if (department) query.department = department;
    if (status) query.status = status;
    
    const employees = await Employee.find(query).sort({ name: 1 });
    res.json({ success: true, data: employees });
  } catch (error) { next(error); }
};

export const getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: employee });
  } catch (error) { next(error); }
};

export const updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    res.json({ success: true, data: employee });
  } catch (error) { next(error); }
};

export const deleteEmployee = async (req, res, next) => {
  try {
    await Employee.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    res.json({ success: true, message: 'Employee deleted' });
  } catch (error) { next(error); }
};
