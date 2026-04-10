import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Layout from '../../components/Layout';
import ChartOfAccounts from './ChartOfAccounts';
import JournalEntries from './JournalEntries';
import TrialBalance from './TrialBalance';
import ProfitLoss from './ProfitLoss';
import BalanceSheet from './BalanceSheet';
import { BookOpen, FileText, Scale, TrendingUp, Calculator } from 'lucide-react';

const tabs = [
  { id: 'chart', label: 'Chart of Accounts', icon: BookOpen },
  { id: 'journal', label: 'Journal Entries', icon: FileText },
  { id: 'trial', label: 'Trial Balance', icon: Scale },
  { id: 'pl', label: 'Profit & Loss', icon: TrendingUp },
  { id: 'bs', label: 'Balance Sheet', icon: Calculator },
];

export default function Accounting() {
  const [activeTab, setActiveTab] = useState('chart');

  const renderContent = () => {
    switch (activeTab) {
      case 'chart': return <ChartOfAccounts />;
      case 'journal': return <JournalEntries />;
      case 'trial': return <TrialBalance />;
      case 'pl': return <ProfitLoss />;
      case 'bs': return <BalanceSheet />;
      default: return <ChartOfAccounts />;
    }
  };

  return (
    <Layout>
      <div className="max-w-full">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Accounting</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage your financial records</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-800 mb-6">
          <nav className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition ${
                    activeTab === tab.id
                      ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600'
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderContent()}
        </motion.div>
      </div>
    </Layout>
  );
}
