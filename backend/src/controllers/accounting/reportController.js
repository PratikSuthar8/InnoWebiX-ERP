import JournalEntry from '../../models/JournalEntry.js';
import Account from '../../models/Account.js';

export const getTrialBalance = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { tenantId: req.tenantId, status: 'POSTED' };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    
    const entries = await JournalEntry.find(query).populate('lines.accountId');
    const balances = {};
    
    for (const entry of entries) {
      for (const line of entry.lines) {
        const accountId = line.accountId._id.toString();
        if (!balances[accountId]) {
          balances[accountId] = { account: line.accountId, debit: 0, credit: 0 };
        }
        balances[accountId].debit += line.debit || 0;
        balances[accountId].credit += line.credit || 0;
      }
    }
    
    const trialBalance = Object.values(balances).map(item => ({
      code: item.account.code,
      name: item.account.name,
      type: item.account.type,
      debit: item.debit,
      credit: item.credit
    }));
    
    res.json({ success: true, data: trialBalance });
  } catch (error) {
    next(error);
  }
};

export const getProfitLoss = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { tenantId: req.tenantId, status: 'POSTED' };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    
    const entries = await JournalEntry.find(query).populate('lines.accountId');
    let revenue = 0, expenses = 0;
    
    for (const entry of entries) {
      for (const line of entry.lines) {
        const accountType = line.accountId.type;
        const amount = (line.debit || 0) + (line.credit || 0);
        if (accountType === 'REVENUE') revenue += amount;
        if (accountType === 'EXPENSE') expenses += amount;
      }
    }
    
    const netProfit = revenue - expenses;
    
    res.json({
      success: true,
      data: { revenue, expenses, netProfit, revenueDetails: [], expenseDetails: [] }
    });
  } catch (error) {
    next(error);
  }
};

export const getBalanceSheet = async (req, res, next) => {
  try {
    const { asOfDate } = req.query;
    const query = { tenantId: req.tenantId, status: 'POSTED' };
    if (asOfDate) {
      query.date = { $lte: new Date(asOfDate) };
    }
    
    const entries = await JournalEntry.find(query).populate('lines.accountId');
    const balances = {};
    
    for (const entry of entries) {
      for (const line of entry.lines) {
        const accountId = line.accountId._id.toString();
        if (!balances[accountId]) {
          balances[accountId] = { account: line.accountId, balance: 0 };
        }
        const normalBalance = line.accountId.normalBalance;
        if (normalBalance === 'DEBIT') {
          balances[accountId].balance += (line.debit || 0) - (line.credit || 0);
        } else {
          balances[accountId].balance += (line.credit || 0) - (line.debit || 0);
        }
      }
    }
    
    // Get Profit & Loss for current period to calculate retained earnings
    const plQuery = { tenantId: req.tenantId, status: 'POSTED' };
    if (asOfDate) plQuery.date = { $lte: new Date(asOfDate) };
    const allEntries = await JournalEntry.find(plQuery).populate('lines.accountId');
    
    let revenue = 0, expenses = 0;
    for (const entry of allEntries) {
      for (const line of entry.lines) {
        const accountType = line.accountId.type;
        const amount = (line.debit || 0) + (line.credit || 0);
        if (accountType === 'REVENUE') revenue += amount;
        if (accountType === 'EXPENSE') expenses += amount;
      }
    }
    const netProfit = revenue - expenses;
    
    // Organize by account type
    const assets = [];
    const liabilities = [];
    const equity = [];
    
    for (const item of Object.values(balances)) {
      const account = item.account;
      const balance = item.balance;
      
      if (account.type === 'ASSET') {
        assets.push({ code: account.code, name: account.name, balance });
      } else if (account.type === 'LIABILITY') {
        liabilities.push({ code: account.code, name: account.name, balance });
      } else if (account.type === 'EQUITY') {
        // Skip Current Year Earnings as we'll add net profit separately
        if (account.code !== '3200') {
          equity.push({ code: account.code, name: account.name, balance });
        }
      }
    }
    
    // Add net profit to equity
    equity.push({ code: '9999', name: 'Current Period Net Profit', balance: netProfit });
    
    const totalAssets = assets.reduce((sum, a) => sum + a.balance, 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + l.balance, 0);
    const totalEquity = equity.reduce((sum, e) => sum + e.balance, 0);
    
    res.json({
      success: true,
      data: {
        assets,
        liabilities,
        equity,
        totalAssets,
        totalLiabilities,
        totalEquity,
        asOfDate: asOfDate || new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};
