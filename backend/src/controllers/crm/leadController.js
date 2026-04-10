import Lead from '../../models/Lead.js';
import Opportunity from '../../models/Opportunity.js';

export const createLead = async (req, res, next) => {
  try {
    const lead = await Lead.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: lead });
  } catch (error) { next(error); }
};

export const getLeads = async (req, res, next) => {
  try {
    const { status, assignedTo, source } = req.query;
    const query = { tenantId: req.tenantId };
    if (status) query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;
    if (source) query.source = source;
    
    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: leads });
  } catch (error) { next(error); }
};

export const getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, tenantId: req.tenantId })
      .populate('assignedTo', 'name email');
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    res.json({ success: true, data: lead });
  } catch (error) { next(error); }
};

export const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    res.json({ success: true, data: lead });
  } catch (error) { next(error); }
};

export const deleteLead = async (req, res, next) => {
  try {
    await Lead.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    res.json({ success: true, message: 'Lead deleted' });
  } catch (error) { next(error); }
};

export const convertToOpportunity = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found' });
    
    // Create opportunity from lead data
    const opportunity = await Opportunity.create({
      tenantId: req.tenantId,
      leadId: lead._id,
      name: `Opportunity from ${lead.name}`,
      customerName: lead.name,
      customerEmail: lead.email,
      customerPhone: lead.phone,
      value: 0,
      probability: 10,
      stage: 'Prospecting',
      assignedTo: lead.assignedTo,
      notes: `Converted from lead: ${lead.notes || ''}`
    });
    
    // Mark lead as converted
    lead.convertedToOpportunity = true;
    await lead.save();
    
    res.json({ success: true, data: { lead, opportunity } });
  } catch (error) { next(error); }
};
