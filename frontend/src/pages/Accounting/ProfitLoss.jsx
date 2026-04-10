import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card, CardContent } from '../../components/ui/Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function ProfitLoss() {
  const [data, setData] = useState({ revenue: 0, expenses: 0, netProfit: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfitLoss();
  }, []);

  const fetchProfitLoss = async () => {
    try {
      const response = await api.get('/reports/profit-loss');
      setData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch profit & loss:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Profit & Loss Statement</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-500">Revenue</p><p className="text-2xl font-bold text-green-600">${data.revenue.toFixed(2)}</p></div><TrendingUp className="text-green-500" size={32} /></div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-500">Expenses</p><p className="text-2xl font-bold text-red-600">${data.expenses.toFixed(2)}</p></div><TrendingDown className="text-red-500" size={32} /></div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-500">Net Profit</p><p className={`text-2xl font-bold ${data.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>${data.netProfit.toFixed(2)}</p></div></div></CardContent></Card>
      </div>

      <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="p-3 text-left">Description</th><th className="p-3 text-right">Amount ($)</th></tr></thead><tbody><tr className="border-b"><td className="p-3 font-medium">Total Revenue</td><td className="p-3 text-right text-green-600">${data.revenue.toFixed(2)}</td></tr><tr className="border-b"><td className="p-3 font-medium">Total Expenses</td><td className="p-3 text-right text-red-600">(${data.expenses.toFixed(2)})</td></tr><tr className="bg-gray-100 dark:bg-gray-800 font-semibold"><td className="p-3">Net Profit / (Loss)</td><td className="p-3 text-right">${data.netProfit.toFixed(2)}</td></tr></tbody></table></div></CardContent></Card>
    </div>
  );
}
