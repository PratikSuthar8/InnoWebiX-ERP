import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Edit, Trash2, X } from 'lucide-react';

export default function LeaveTypes() {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    defaultDays: 0,
    isPaid: true
  });

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  const fetchLeaveTypes = async () => {
    try {
      const res = await api.get('/leave-types');
      setLeaveTypes(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.code) {
      alert('Name and code are required');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        defaultDays: parseInt(formData.defaultDays) || 0,
        isPaid: formData.isPaid
      };
      
      if (editingType) {
        await api.put(`/leave-types/${editingType._id}`, payload);
      } else {
        await api.post('/leave-types', payload);
      }
      await fetchLeaveTypes();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Failed to save leave type');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingType(null);
    setFormData({ name: '', code: '', defaultDays: 0, isPaid: true });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (type) => {
    setEditingType(type);
    setFormData({
      name: type.name,
      code: type.code,
      defaultDays: type.defaultDays,
      isPaid: type.isPaid
    });
    setShowModal(true);
  };

  const deleteLeaveType = async (id) => {
    if (confirm('Delete this leave type?')) {
      await api.delete(`/leave-types/${id}`);
      fetchLeaveTypes();
    }
  };

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Leave Types</h1><p className="text-sm text-gray-500">Configure leave policies</p></div>
        <Button onClick={openCreateModal} size="sm"><Plus size={16} className="mr-1" /> Add Leave Type</Button>
      </div>

      <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 dark:bg-gray-800 border-b"><tr><th className="text-left px-4 py-3">Name</th><th className="text-left px-4 py-3">Code</th><th className="text-left px-4 py-3">Default Days</th><th className="text-left px-4 py-3">Paid</th><th className="text-left px-4 py-3">Actions</th></tr></thead><tbody>
        {leaveTypes.length === 0 ? <tr><td colSpan="5" className="text-center py-8">No leave types found</td></tr> : leaveTypes.map(type => (
          <tr key={type._id} className="border-b hover:bg-gray-50"><td className="px-4 py-3">{type.name}</td><td className="px-4 py-3 font-mono text-xs">{type.code}</td><td className="px-4 py-3">{type.defaultDays}</td><td className="px-4 py-3">{type.isPaid ? 'Yes' : 'No'}</td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => openEditModal(type)} className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"><Edit size={16} /></button><button onClick={() => deleteLeaveType(type._id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></div></td></tr>
        ))}
      </tbody></table></div></CardContent></Card>

      {showModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"><div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-xl font-semibold">{editingType ? 'Edit Leave Type' : 'Add Leave Type'}</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
      <form onSubmit={handleSubmit} className="space-y-4"><div><label className="block text-sm font-medium mb-1">Name *</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
      <div><label className="block text-sm font-medium mb-1">Code *</label><input type="text" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
      <div><label className="block text-sm font-medium mb-1">Default Days</label><input type="number" value={formData.defaultDays} onChange={e => setFormData({...formData, defaultDays: e.target.value === '' ? 0 : parseInt(e.target.value)})} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="flex items-center gap-2"><input type="checkbox" checked={formData.isPaid} onChange={e => setFormData({...formData, isPaid: e.target.checked})} /> Paid Leave</label></div>
      <div className="flex gap-3 pt-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Saving...' : 'Save'}</Button></div></form></div></div>)}
    </Layout>
  );
}
