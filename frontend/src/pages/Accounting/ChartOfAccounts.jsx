import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Edit, Trash2, RefreshCw } from 'lucide-react';

export default function ChartOfAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'ASSET',
    normalBalance: 'DEBIT',
    description: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data.data);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const initializeAccounts = async () => {
    await api.get('/accounts/init');
    fetchAccounts();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAccount) {
        await api.put(`/accounts/${editingAccount._id}`, formData);
      } else {
        await api.post('/accounts', formData);
      }
      fetchAccounts();
      closeModal();
    } catch (error) {
      console.error('Failed to save account:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this account?')) {
      await api.delete(`/accounts/${id}`);
      fetchAccounts();
    }
  };

  const openModal = (account = null) => {
    if (account) {
      setEditingAccount(account);
      setFormData({
        code: account.code,
        name: account.name,
        type: account.type,
        normalBalance: account.normalBalance,
        description: account.description || ''
      });
    } else {
      setEditingAccount(null);
      setFormData({ code: '', name: '', type: 'ASSET', normalBalance: 'DEBIT', description: '' });
    }
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const getTypeColor = (type) => {
    const colors = {
      ASSET: 'text-green-600 dark:text-green-400',
      LIABILITY: 'text-red-600 dark:text-red-400',
      EQUITY: 'text-blue-600 dark:text-blue-400',
      REVENUE: 'text-purple-600 dark:text-purple-400',
      EXPENSE: 'text-orange-600 dark:text-orange-400'
    };
    return colors[type] || 'text-gray-600';
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-lg font-semibold">Chart of Accounts</h2>
          <p className="text-xs text-gray-500">{accounts.length} accounts</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={initializeAccounts} variant="outline" size="sm">
            <RefreshCw size={14} className="mr-1" /> Reset
          </Button>
          <Button onClick={() => openModal()} size="sm">
            <Plus size={14} className="mr-1" /> Add Account
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="p-3 text-left">Code</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left">Normal</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc._id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="p-3 font-mono text-xs">{acc.code}</td>
                    <td className="p-3">{acc.name}</td>
                    <td className={`p-3 ${getTypeColor(acc.type)}`}>{acc.type}</td>
                    <td className="p-3">{acc.normalBalance}</td>
                    <td className="p-3 text-center">
                      <button onClick={() => openModal(acc)} className="p-1 text-indigo-600 mr-2">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(acc._id)} className="p-1 text-red-600">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-5">
            <h2 className="text-lg font-semibold mb-4">{editingAccount ? 'Edit Account' : 'Add Account'}</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input type="text" placeholder="Account Code" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800" required />
              <input type="text" placeholder="Account Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800" required />
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800">
                <option value="ASSET">Asset</option><option value="LIABILITY">Liability</option><option value="EQUITY">Equity</option><option value="REVENUE">Revenue</option><option value="EXPENSE">Expense</option>
              </select>
              <select value={formData.normalBalance} onChange={e => setFormData({...formData, normalBalance: e.target.value})} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800">
                <option value="DEBIT">Debit</option><option value="CREDIT">Credit</option>
              </select>
              <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={2} className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800" />
              <div className="flex gap-2 pt-2"><Button type="button" variant="outline" onClick={closeModal} className="flex-1">Cancel</Button><Button type="submit" className="flex-1">Save</Button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
