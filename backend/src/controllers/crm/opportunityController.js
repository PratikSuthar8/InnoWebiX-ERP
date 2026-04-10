import Opportunity from '../../models/Opportunity.js';
import SalesOrder from '../../models/SalesOrder.js';

export const createOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: opportunity });
  } catch (error) { next(error); }
};

export const getOpportunities = async (req, res, next) => {
  try {
    const { stage, assignedTo } = req.query;
    const query = { tenantId: req.tenantId };
    if (stage) query.stage = stage;
    if (assignedTo) query.assignedTo = assignedTo;
    
    const opportunities = await Opportunity.find(query)
      .populate('assignedTo', 'name email')
      .populate('leadId', 'name email')
      .sort({ expectedCloseDate: 1 });
    res.json({ success: true, data: opportunities });
  } catch (error) { next(error); }
};

export const getOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('assignedTo', 'name email')
      .populate('leadId', 'name email');
    if (!opportunity) return res.status(404).json({ success: false, message: 'Opportunity not found' });
    res.json({ success: true, data: opportunity });
  } catch (error) { next(error); }
};

export const updateOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    res.json({ success: true, data: opportunity });
  } catch (error) { next(error); }
};

export const deleteOpportunity = async (req, res, next) => {
  try {
    await Opportunity.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    res.json({ success: true, message: 'Opportunity deleted' });
  } catch (error) { next(error); }
};

export const convertToSalesOrder = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!opportunity) return res.status(404).json({ success: false, message: 'Opportunity not found' });
    
    // Create a draft sales order from opportunity
    const salesOrder = await SalesOrder.create({
      tenantId: req.tenantId,
      customerName: opportunity.customerName,
      customerEmail: opportunity.customerEmail,
      customerPhone: opportunity.customerPhone,
      items: [],
      total: opportunity.value,
      status: 'DRAFT'
    });
    
    opportunity.convertedToSalesOrder = true;
    opportunity.salesOrderId = salesOrder._id;
    opportunity.stage = 'Closed Won';
    await opportunity.save();
    
    res.json({ success: true, data: { opportunity, salesOrder } });
  } catch (error) { next(error); }
};
