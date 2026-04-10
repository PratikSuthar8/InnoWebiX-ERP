import Account from '../../models/Account.js';
import { defaultAccounts } from '../../utils/defaultAccounts.js';

export const initializeAccounts = async (req, res, next) => {
  try {
    const existing = await Account.countDocuments({ tenantId: req.tenantId });
    if (existing === 0) {
      const accounts = defaultAccounts.map(acc => ({ ...acc, tenantId: req.tenantId }));
      await Account.insertMany(accounts);
      res.json({ success: true, message: `Created ${accounts.length} accounts` });
    } else {
      res.json({ success: true, message: 'Accounts already exist' });
    }
  } catch (error) {
    next(error);
  }
};

export const getAccounts = async (req, res, next) => {
  try {
    const accounts = await Account.find({ tenantId: req.tenantId }).sort('code');
    res.json({ success: true, data: accounts });
  } catch (error) {
    next(error);
  }
};

export const createAccount = async (req, res, next) => {
  try {
    const account = await Account.create({ ...req.body, tenantId: req.tenantId });
    res.status(201).json({ success: true, data: account });
  } catch (error) {
    next(error);
  }
};

export const updateAccount = async (req, res, next) => {
  try {
    const account = await Account.findOneAndUpdate(
      { _id: req.params.id, tenantId: req.tenantId },
      req.body,
      { new: true }
    );
    res.json({ success: true, data: account });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req, res, next) => {
  try {
    await Account.findOneAndDelete({ _id: req.params.id, tenantId: req.tenantId });
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    next(error);
  }
};
