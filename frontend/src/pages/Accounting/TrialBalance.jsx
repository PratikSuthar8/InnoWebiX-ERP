import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card, CardContent } from '../../components/ui/Card';
import { Download } from 'lucide-react';

export default function TrialBalance() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrialBalance();
  }, []);

  const fetchTrialBalance = async () => {
    try {
      const response = await api.get('/reports/trial-balance');
      setData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch trial balance:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalDebit = data.reduce((sum, item) => sum + item.debit, 0);
  const totalCredit = data.reduce((sum, item) => sum + item.credit, 0);

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Trial Balance</h2>
        <button className="flex items-center gap-1 text-sm text-indigo-600"><Download size={14} /> Export</button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr><th className="p-3 text-left">Account Code</th><th className="p-3 text-left">Account Name</th><th className="p-3 text-right">Debit ($)</th><th className="p-3 text-right">Credit ($)</th></tr>
              </thead>
              <tbody>
                {data.map((item, idx) => (
                  <tr key={idx} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="p-3 font-mono text-xs">{item.code}</td>
                    <td className="p-3">{item.name}</td>
                    <td className="p-3 text-right">${item.debit?.toFixed(2)}</td>
                    <td className="p-3 text-right">${item.credit?.toFixed(2)}</td>
                  </tr>
                ))}
                <tr className="bg-gray-100 dark:bg-gray-800 font-semibold">
                  <td colSpan="2" className="p-3 text-right">Total:</td>
                  <td className="p-3 text-right">${totalDebit.toFixed(2)}</td>
                  <td className="p-3 text-right">${totalCredit.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
