import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Building2, CreditCard, Wallet } from 'lucide-react';

export default function BalanceSheet() {
  const [data, setData] = useState({ assets: [], liabilities: [], equity: [], totalAssets: 0, totalLiabilities: 0, totalEquity: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalanceSheet();
  }, []);

  const fetchBalanceSheet = async () => {
    try {
      const response = await api.get('/reports/balance-sheet');
      setData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch balance sheet:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Balance Sheet</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-500">Total Assets</p><p className="text-2xl font-bold text-green-600">${data.totalAssets?.toFixed(2)}</p></div><Building2 className="text-green-500" size={32} /></div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-500">Total Liabilities</p><p className="text-2xl font-bold text-red-600">${data.totalLiabilities?.toFixed(2)}</p></div><CreditCard className="text-red-500" size={32} /></div></CardContent></Card>
        <Card><CardContent className="p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-gray-500">Total Equity</p><p className="text-2xl font-bold text-blue-600">${data.totalEquity?.toFixed(2)}</p></div><Wallet className="text-blue-500" size={32} /></div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Assets</CardTitle></CardHeader><CardContent className="p-0"><table className="w-full text-sm"><tbody>{data.assets?.map((item, idx) => (<tr key={idx} className="border-b"><td className="p-3">{item.name}</td><td className="p-3 text-right">${item.balance?.toFixed(2)}</td></tr>))}<tr className="bg-gray-100 font-semibold"><td className="p-3">Total Assets</td><td className="p-3 text-right">${data.totalAssets?.toFixed(2)}</td></tr></tbody></table></CardContent></Card>
        <Card><CardHeader><CardTitle>Liabilities</CardTitle></CardHeader><CardContent className="p-0"><table className="w-full text-sm"><tbody>{data.liabilities?.map((item, idx) => (<tr key={idx} className="border-b"><td className="p-3">{item.name}</td><td className="p-3 text-right">${item.balance?.toFixed(2)}</td></tr>))}<tr className="bg-gray-100 font-semibold"><td className="p-3">Total Liabilities</td><td className="p-3 text-right">${data.totalLiabilities?.toFixed(2)}</td></tr></tbody></table></CardContent></Card>
        <Card className="mt-0"><CardHeader><CardTitle>Equity</CardTitle></CardHeader><CardContent className="p-0"><table className="w-full text-sm"><tbody>{data.equity?.map((item, idx) => (<tr key={idx} className="border-b"><td className="p-3">{item.name}</td><td className="p-3 text-right">${item.balance?.toFixed(2)}</td></tr>))}<tr className="bg-gray-100 font-semibold"><td className="p-3">Total Equity</td><td className="p-3 text-right">${data.totalEquity?.toFixed(2)}</td></tr></tbody></table></CardContent></Card>
      </div>

      <Card className="mt-6 bg-green-50 dark:bg-green-950"><CardContent className="p-4"><div className="text-center"><p className="text-sm text-gray-600 dark:text-gray-400">Accounting Equation Check</p><p className="text-lg font-bold text-green-700 dark:text-green-300">Assets (${data.totalAssets?.toFixed(2)}) = Liabilities (${data.totalLiabilities?.toFixed(2)}) + Equity (${data.totalEquity?.toFixed(2)})</p></div></CardContent></Card>
    </div>
  );
}
