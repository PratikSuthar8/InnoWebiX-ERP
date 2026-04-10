import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Edit, Trash2, Eye, X, Search, TrendingUp, DollarSign, Calendar, User } from 'lucide-react';

const STAGES = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

function Opportunities() {
  const [opportunities, setOpportunities] = useState([]);
  const [users, setUsers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [editingOpp, setEditingOpp] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStage, setFilterStage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    leadId: '',
    name: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    value: 0,
    probability: 0,
    stage: 'Prospecting',
    expectedCloseDate: '',
    assignedTo: '',
    notes: ''
  });

  useEffect(() => {
    fetchOpportunities();
    fetchUsers();
    fetchLeads();
  }, [filterStage]);

  const fetchOpportunities = async () => {
    try {
      let url = '/opportunities';
      if (filterStage) url += `?stage=${filterStage}`;
      const res = await api.get(url);
      setOpportunities(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) { console.error(err); }
  };

  const fetchLeads = async () => {
    try {
      const res = await api.get('/leads?status=Qualified');
      setLeads(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.customerName) {
      alert('Name and customer name are required');
      return;
    }
    setSubmitting(true);
    try {
      if (editingOpp) {
        await api.put(`/opportunities/${editingOpp._id}`, formData);
      } else {
        await api.post('/opportunities', formData);
      }
      await fetchOpportunities();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Failed to save opportunity');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingOpp(null);
    setFormData({
      leadId: '',
      name: '',
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      value: 0,
      probability: 0,
      stage: 'Prospecting',
      expectedCloseDate: '',
      assignedTo: '',
      notes: ''
    });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (opp) => {
    setEditingOpp(opp);
    setFormData({
      leadId: opp.leadId?._id || '',
      name: opp.name,
      customerName: opp.customerName,
      customerEmail: opp.customerEmail || '',
      customerPhone: opp.customerPhone || '',
      value: opp.value,
      probability: opp.probability,
      stage: opp.stage,
      expectedCloseDate: opp.expectedCloseDate ? opp.expectedCloseDate.split('T')[0] : '',
      assignedTo: opp.assignedTo?._id || '',
      notes: opp.notes || ''
    });
    setShowModal(true);
  };

  const viewOpportunity = async (id) => {
    try {
      const res = await api.get(`/opportunities/${id}`);
      setSelectedOpp(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load opportunity details'); }
  };

  const deleteOpportunity = async (id) => {
    if (confirm('Delete this opportunity?')) {
      await api.delete(`/opportunities/${id}`);
      fetchOpportunities();
    }
  };

  const convertToOrder = async (id) => {
    if (confirm('Convert this opportunity to sales order?')) {
      try {
        await api.post(`/opportunities/${id}/convert-to-order`);
        fetchOpportunities();
        alert('Opportunity converted to sales order');
      } catch (err) {
        alert('Failed to convert');
      }
    }
  };

  const getStageColor = (stage) => {
    const colors = {
      Prospecting: 'bg-gray-100 text-gray-800',
      Qualification: 'bg-blue-100 text-blue-800',
      Proposal: 'bg-purple-100 text-purple-800',
      Negotiation: 'bg-yellow-100 text-yellow-800',
      'Closed Won': 'bg-green-100 text-green-800',
      'Closed Lost': 'bg-red-100 text-red-800'
    };
    return colors[stage] || 'bg-gray-100';
  };

  const filteredOpps = opportunities.filter(opp =>
    opp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opp.customerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Opportunities</h1><p className="text-sm text-gray-500">Manage sales pipeline and deals</p></div>
        <Button onClick={openCreateModal} size="sm"><Plus size={16} className="mr-1" /> Add Opportunity</Button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filterStage} onChange={e => setFilterStage(e.target.value)} className="px-3 py-2 border rounded-lg text-sm dark:bg-gray-800"><option value="">All Stages</option>{STAGES.map(s => <option key={s} value={s}>{s}</option>)}</select>
        <div className="relative flex-1 max-w-xs"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} /><input type="text" placeholder="Search opportunities..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm dark:bg-gray-800" /></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredOpps.length === 0 ? <div className="col-span-full text-center py-12 text-gray-500">No opportunities found</div> : filteredOpps.map(opp => (
          <Card key={opp._id} className="hover:shadow-lg transition">
            <CardContent className="p-5">
              <div className="flex justify-between items-start mb-3">
                <div><h3 className="text-lg font-semibold text-gray-900 dark:text-white">{opp.name}</h3><p className="text-sm text-gray-500">{opp.customerName}</p></div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStageColor(opp.stage)}`}>{opp.stage}</span>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between"><span className="text-sm text-gray-500">Value:</span><span className="text-lg font-semibold text-green-600">${opp.value?.toLocaleString()}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-gray-500">Probability:</span><div className="w-32 bg-gray-200 rounded-full h-2"><div className="bg-blue-600 h-2 rounded-full" style={{ width: `${opp.probability}%` }}></div></div><span>{opp.probability}%</span></div>
                {opp.expectedCloseDate && <div className="flex items-center gap-2 text-sm text-gray-500"><Calendar size={14} />Expected: {new Date(opp.expectedCloseDate).toLocaleDateString()}</div>}
                <div className="flex items-center gap-2 text-sm text-gray-500"><User size={14} />{opp.assignedTo?.name || 'Unassigned'}</div>
              </div>
              <div className="flex gap-2 pt-3 border-t"><button onClick={() => viewOpportunity(opp._id)} className="flex-1 px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg">View</button><button onClick={() => openEditModal(opp)} className="flex-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg">Edit</button>{opp.stage !== 'Closed Won' && !opp.convertedToSalesOrder && <button onClick={() => convertToOrder(opp._id)} className="flex-1 px-3 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded-lg">Convert</button>}<button onClick={() => deleteOpportunity(opp._id)} className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg">Delete</button></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto"><div className="bg-white dark:bg-gray-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-auto"><div className="flex justify-between items-center p-5 border-b"><h2 className="text-xl font-semibold">{editingOpp ? 'Edit Opportunity' : 'Add Opportunity'}</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
      <form onSubmit={handleSubmit} className="p-5 space-y-4"><div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1">Opportunity Name *</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div><div><label className="block text-sm font-medium mb-1">Customer Name *</label><input type="text" value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1">Customer Email</label><input type="email" value={formData.customerEmail} onChange={e => setFormData({...formData, customerEmail: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div><div><label className="block text-sm font-medium mb-1">Customer Phone</label><input type="text" value={formData.customerPhone} onChange={e => setFormData({...formData, customerPhone: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1">Value ($)</label><input type="number" step="0.01" value={formData.value} onChange={e => setFormData({...formData, value: parseFloat(e.target.value) || 0})} className="w-full px-3 py-2 border rounded-lg" /></div><div><label className="block text-sm font-medium mb-1">Probability (%)</label><input type="number" value={formData.probability} onChange={e => setFormData({...formData, probability: parseInt(e.target.value) || 0})} min="0" max="100" className="w-full px-3 py-2 border rounded-lg" /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1">Stage</label><select value={formData.stage} onChange={e => setFormData({...formData, stage: e.target.value})} className="w-full px-3 py-2 border rounded-lg">{STAGES.map(s => <option key={s} value={s}>{s}</option>)}</select></div><div><label className="block text-sm font-medium mb-1">Expected Close Date</label><input type="date" value={formData.expectedCloseDate} onChange={e => setFormData({...formData, expectedCloseDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div></div>
      <div><label className="block text-sm font-medium mb-1">Assigned To</label><select value={formData.assignedTo} onChange={e => setFormData({...formData, assignedTo: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="">Unassigned</option>{users.map(u => <option key={u._id} value={u._id}>{u.name || u.email}</option>)}</select></div>
      <div><label className="block text-sm font-medium mb-1">Notes</label><textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={3} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div className="flex gap-3 pt-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Saving...' : 'Save Opportunity'}</Button></div></form></div></div>)}

      {/* View Modal */}
      {showViewModal && selectedOpp && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"><div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full"><div className="flex justify-between items-center p-5 border-b"><h2 className="text-xl font-semibold">Opportunity Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
      <div className="p-5 space-y-3"><div className="grid grid-cols-2 gap-2 text-sm"><div className="text-gray-500">Name:</div><div className="font-medium">{selectedOpp.name}</div><div className="text-gray-500">Customer:</div><div>{selectedOpp.customerName}</div><div className="text-gray-500">Email:</div><div>{selectedOpp.customerEmail || '-'}</div><div className="text-gray-500">Phone:</div><div>{selectedOpp.customerPhone || '-'}</div><div className="text-gray-500">Value:</div><div className="text-green-600 font-semibold">${selectedOpp.value?.toLocaleString()}</div><div className="text-gray-500">Probability:</div><div>{selectedOpp.probability}%</div><div className="text-gray-500">Stage:</div><div>{selectedOpp.stage}</div><div className="text-gray-500">Expected Close:</div><div>{selectedOpp.expectedCloseDate ? new Date(selectedOpp.expectedCloseDate).toLocaleDateString() : '-'}</div><div className="text-gray-500">Assigned To:</div><div>{selectedOpp.assignedTo?.name || 'Unassigned'}</div><div className="text-gray-500">Notes:</div><div>{selectedOpp.notes || '-'}</div></div></div></div></div>)}
    </Layout>
  );
}

export default Opportunities;
