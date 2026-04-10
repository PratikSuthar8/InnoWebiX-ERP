export const defaultAccounts = [
  // Assets
  { code: '1000', name: 'Cash', type: 'ASSET', normalBalance: 'DEBIT' },
  { code: '1100', name: 'Accounts Receivable', type: 'ASSET', normalBalance: 'DEBIT' },
  { code: '1200', name: 'Inventory', type: 'ASSET', normalBalance: 'DEBIT' },
  { code: '1300', name: 'Prepaid Expenses', type: 'ASSET', normalBalance: 'DEBIT' },
  { code: '1500', name: 'Fixed Assets', type: 'ASSET', normalBalance: 'DEBIT' },
  { code: '1510', name: 'Accumulated Depreciation', type: 'ASSET', normalBalance: 'CREDIT' },
  
  // Liabilities
  { code: '2000', name: 'Accounts Payable', type: 'LIABILITY', normalBalance: 'CREDIT' },
  { code: '2100', name: 'Accrued Expenses', type: 'LIABILITY', normalBalance: 'CREDIT' },
  { code: '2200', name: 'Short-term Loans', type: 'LIABILITY', normalBalance: 'CREDIT' },
  { code: '2300', name: 'Long-term Loans', type: 'LIABILITY', normalBalance: 'CREDIT' },
  { code: '2400', name: 'Tax Payable', type: 'LIABILITY', normalBalance: 'CREDIT' },
  
  // Equity
  { code: '3000', name: 'Owner\'s Capital', type: 'EQUITY', normalBalance: 'CREDIT' },
  { code: '3100', name: 'Retained Earnings', type: 'EQUITY', normalBalance: 'CREDIT' },
  { code: '3200', name: 'Current Year Earnings', type: 'EQUITY', normalBalance: 'CREDIT' },
  
  // Revenue
  { code: '4000', name: 'Sales Revenue', type: 'REVENUE', normalBalance: 'CREDIT' },
  { code: '4100', name: 'Service Revenue', type: 'REVENUE', normalBalance: 'CREDIT' },
  { code: '4200', name: 'Interest Income', type: 'REVENUE', normalBalance: 'CREDIT' },
  
  // Expenses
  { code: '5000', name: 'Cost of Goods Sold', type: 'EXPENSE', normalBalance: 'DEBIT' },
  { code: '5100', name: 'Salaries Expense', type: 'EXPENSE', normalBalance: 'DEBIT' },
  { code: '5200', name: 'Rent Expense', type: 'EXPENSE', normalBalance: 'DEBIT' },
  { code: '5300', name: 'Utilities Expense', type: 'EXPENSE', normalBalance: 'DEBIT' },
  { code: '5400', name: 'Office Supplies', type: 'EXPENSE', normalBalance: 'DEBIT' },
  { code: '5500', name: 'Depreciation Expense', type: 'EXPENSE', normalBalance: 'DEBIT' },
  { code: '5600', name: 'Tax Expense', type: 'EXPENSE', normalBalance: 'DEBIT' }
];
