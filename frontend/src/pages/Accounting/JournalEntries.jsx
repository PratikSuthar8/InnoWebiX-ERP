import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Eye, CheckCircle, XCircle } from 'lucide-react';

export default function JournalEntries() {
  const [entries, setEntries] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    lines: [{ accountId: '', debit: 0, credit: 0 }]
  });

  useEffect(() => {
    fetchEntries();
    fetchAccounts();
  }, []);

  const fetchEntries = async () => {
    try {
      const response = await api.get('/journal-entries');
      setEntries(response.data.data);
    } catch (error) {
      console.error('Failed to fetch entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data.data);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    }
  };

  const addLine = () => {
    setFormData({ ...formData, lines: [...formData.lines, { accountId: '', debit: 0, credit: 0 }] });
  };

  const removeLine = (index) => {
    const newLines = formData.lines.filter((_, i) => i !== index);
    setFormData({ ...formData, lines: newLines });
  };

  const updateLine = (index, field, value) => {
    const newLines = [...formData.lines];
    newLines[index][field] = field === 'debit' || field === 'credit' ? parseFloat(value) || 0 : value;
    setFormData({ ...formData, lines: newLines });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate that at least one line has account
    if (!formData.lines.some(line => line.accountId)) {
      alert('Please select at least one account');
      return;
    }
    
    // Validate debit = credit
    let totalDebit = 0, totalCredit = 0;
    for (const line of formData.lines) {
      totalDebit += line.debit || 0;
      totalCredit += line.credit || 0;
    }
    
    if (totalDebit !== totalCredit) {
      alert('Total debits must equal total credits');
      return;
    }
    
    try {
      await api.post('/journal-entries', {
        date: new Date(formData.date).toISOString(),
        description: formData.description,
        lines: formData.lines.filter(line => line.accountId)
      });
      fetchEntries();
      setShowModal(false);
      setFormData({ date: new Date().toISOString().split('T')[0], description: '', lines: [{ accountId: '', debit: 0, credit: 0 }] });
    } catch (error) {
      console.error('Failed to create entry:', error);
      alert(error.response?.data?.message || 'Failed to create journal entry');
    }
  };

  const postEntry = async (id) => {
    try {
      await api.post(`/journal-entries/${id}/post`);
      fetchEntries();
    } catch (error) {
      console.error('Failed to post entry:', error);
      alert('Failed to post entry');
    }
  };

  const viewEntry = async (id) => {
    const response = await api.get(`/journal-entries`);
    const entry = response.data.data.find(e => e._id === id);
    setSelectedEntry(entry);
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Journal Entries</h2>
        <Button onClick={() => setShowModal(true)} size="sm"><Plus size={14} className="mr-1" /> New Entry</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="p-3 text-left">Entry #</th>
                  <th className="p-3 text-left">Date</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map(entry => (
                  <tr key={entry._id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="p-3 font-mono text-xs">{entry.entryNumber}</td>
                    <td className="p-3">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="p-3">{entry.description}</td>
                    <td className="p-3">
                      {entry.status === 'POSTED' ? <span className="text-green-600">Posted</span> : <span className="text-yellow-600">Draft</span>}
                    </td>
                    <td className="p-3 text-center">
                      <button onClick={() => viewEntry(entry._id)} className="p-1 text-indigo-600 mr-2"><Eye size={14} /></button>
                      {entry.status !== 'POSTED' && <button onClick={() => postEntry(entry._id)} className="p-1 text-green-600"><CheckCircle size={14} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create Entry Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-3xl w-full max-h-[80vh] overflow-auto p-5">
            <h2 className="text-lg font-semibold mb-4">Create Journal Entry</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm">Date</label>
                  <input 
                    type="date" 
                    value={formData.date} 
                    onChange={e => setFormData({...formData, date: e.target.value})} 
                    className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800" 
                    required 
                  />
                </div>
              </div>
              <div>
                <label className="text-sm">Description</label>
                <input 
                  type="text" 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800" 
                  required 
                />
              </div>
              <div>
                <label className="text-sm mb-2 block">Journal Lines</label>
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="p-2 text-left">Account</th>
                      <th className="p-2 text-center">Debit</th>
                      <th className="p-2 text-center">Credit</th>
                      <th className="p-2 text-center"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.lines.map((line, idx) => (
                      <tr key={idx}>
                        <td className="p-2">
                          <select 
                            value={line.accountId} 
                            onChange={e => updateLine(idx, 'accountId', e.target.value)} 
                            className="w-full px-2 py-1 border rounded-lg dark:bg-gray-800"
                            required={idx === 0}
                          >
                            <option value="">Select Account</option>
                            {accounts.map(acc => (
                              <option key={acc._id} value={acc._id}>{acc.code} - {acc.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2">
                          <input 
                            type="number" 
                            step="0.01" 
                            value={line.debit} 
                            onChange={e => updateLine(idx, 'debit', e.target.value)} 
                            className="w-24 px-2 py-1 border rounded-lg text-right" 
                          />
                        </td>
                        <td className="p-2">
                          <input 
                            type="number" 
                            step="0.01" 
                            value={line.credit} 
                            onChange={e => updateLine(idx, 'credit', e.target.value)} 
                            className="w-24 px-2 py-1 border rounded-lg text-right" 
                          />
                        </td>
                        <td className="p-2">
                          <button type="button" onClick={() => removeLine(idx)} className="text-red-600">
                            <XCircle size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Button type="button" variant="outline" onClick={addLine} size="sm" className="mt-2">+ Add Line</Button>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button>
                <Button type="submit" className="flex-1">Create Entry</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Entry Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full p-5">
            <div className="flex justify-between">
              <h2 className="text-lg font-semibold">{selectedEntry.entryNumber}</h2>
              <button onClick={() => setSelectedEntry(null)} className="text-gray-500">✕</button>
            </div>
            <div className="mt-4 space-y-2">
              <p><strong>Date:</strong> {new Date(selectedEntry.date).toLocaleDateString()}</p>
              <p><strong>Description:</strong> {selectedEntry.description}</p>
              <p><strong>Status:</strong> {selectedEntry.status}</p>
            </div>
            <table className="w-full mt-4 text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-left">Account</th>
                  <th className="p-2 text-right">Debit</th>
                  <th className="p-2 text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {selectedEntry.lines.map((line, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="p-2">{line.accountId?.code} - {line.accountId?.name}</td>
                    <td className="p-2 text-right">${line.debit?.toFixed(2)}</td>
                    <td className="p-2 text-right">${line.credit?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
