import JournalEntry from '../../models/JournalEntry.js';
import Account from '../../models/Account.js';

export const createJournalEntry = async (req, res, next) => {
  try {
    const { date, reference, referenceType, description, lines } = req.body;
    
    // Validate debit = credit
    let totalDebit = 0, totalCredit = 0;
    for (const line of lines) {
      totalDebit += line.debit || 0;
      totalCredit += line.credit || 0;
    }
    
    if (totalDebit !== totalCredit) {
      return res.status(400).json({ 
        success: false, 
        message: 'Total debits must equal total credits' 
      });
    }
    
    const entry = await JournalEntry.create({
      tenantId: req.tenantId,
      date,
      reference,
      referenceType,
      description,
      lines,
      createdBy: req.user.userId
    });
    
    res.status(201).json({ success: true, data: entry });
  } catch (error) {
    next(error);
  }
};

export const getJournalEntries = async (req, res, next) => {
  try {
    const entries = await JournalEntry.find({ tenantId: req.tenantId })
      .populate('lines.accountId', 'code name')
      .populate('createdBy', 'name')
      .sort({ date: -1, createdAt: -1 });
    res.json({ success: true, data: entries });
  } catch (error) {
    next(error);
  }
};

export const postJournalEntry = async (req, res, next) => {
  try {
    const entry = await JournalEntry.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      { 
        status: 'POSTED',
        postedBy: req.user.userId,
        postedAt: new Date()
      },
      { new: true }
    );
    res.json({ success: true, data: entry });
  } catch (error) {
    next(error);
  }
};
