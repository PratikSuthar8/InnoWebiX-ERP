import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Edit, Trash2, Eye, X, Search, Users, Mail, Phone, Building, Tag, UserCheck } from 'lucide-react';

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [editingLead, setEditingLead] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    source: 'Other',
    status: 'New',
    assignedTo: '',
    notes: ''
  });

  useEffect(() => {
    fetchLeads();
    fetchUsers();
  }, [filterStatus]);

  const fetchLeads = async () => {
    try {
      let url = '/leads';
      if (filterStatus) url += `?status=${filterStatus}`;
      const res = await api.get(url);
      setLeads(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert('Name and email are required');
      return;
    }
    setSubmitting(true);
    try {
      if (editingLead) {
        await api.put(`/leads/${editingLead._id}`, formData);
      } else {
        await api.post('/leads', formData);
      }
      await fetchLeads();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Failed to save lead');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingLead(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      source: 'Other',
      status: 'New',
      assignedTo: '',
      notes: ''
    });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone || '',
      company: lead.company || '',
      source: lead.source || 'Other',
      status: lead.status,
      assignedTo: lead.assignedTo?._id || '',
      notes: lead.notes || ''
    });
    setShowModal(true);
  };

  const viewLead = async (id) => {
    try {
      const res = await api.get(`/leads/${id}`);
      setSelectedLead(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load lead details'); }
  };

  const deleteLead = async (id) => {
    if (confirm('Delete this lead?')) {
      await api.delete(`/leads/${id}`);
      fetchLeads();
    }
  };

  const convertToOpportunity = async (id) => {
    if (confirm('Convert this lead to opportunity?')) {
      try {
        await api.post(`/leads/${id}/convert`);
        fetchLeads();
        alert('Lead converted to opportunity successfully!');
      } catch (err) {
        alert('Failed to convert lead');
      }
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      New: 'bg-blue-100 text-blue-800',
      Contacted: 'bg-yellow-100 text-yellow-800',
      Qualified: 'bg-green-100 text-green-800',
      Lost: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100';
  };

  const filteredLeads = leads.filter(lead =>
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (lead.company && lead.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Leads</h1><p className="text-sm text-gray-500">Manage sales leads and prospects</p></div>
        <Button onClick={openCreateModal} size="sm"><Plus size={16} className="mr-1" /> Add Lead</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 border rounded-lg text-sm dark:bg-gray-800">
          <option value="">All Status</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Qualified">Qualified</option>
          <option value="Lost">Lost</option>
        </select>
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
          <input type="text" placeholder="Search leads..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm dark:bg-gray-800" />
        </div>
      </div>

      {/* Leads Grid - Card View instead of Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredLeads.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">No leads found</div>
        ) : (
          filteredLeads.map(lead => (
            <Card key={lead._id} className="hover:shadow-lg transition">
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{lead.name}</h3>
                    <p className="text-sm text-gray-500">{lead.company || 'No company'}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(lead.status)}`}>
                    {lead.status}
                  </span>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Mail size={14} />
                    <span>{lead.email}</span>
                  </div>
                  {lead.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Phone size={14} />
                      <span>{lead.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Tag size={14} />
                    <span>Source: {lead.source}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <UserCheck size={14} />
                    <span>Assigned to: {lead.assignedTo?.name || 'Unassigned'}</span>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <button onClick={() => viewLead(lead._id)} className="flex-1 px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition">View</button>
                  <button onClick={() => openEditModal(lead)} className="flex-1 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition">Edit</button>
                  {lead.status !== 'Lost' && !lead.convertedToOpportunity && (
                    <button onClick={() => convertToOpportunity(lead._id)} className="flex-1 px-3 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded-lg transition">Convert</button>
                  )}
                  <button onClick={() => deleteLead(lead._id)} className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition">Delete</button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create/Edit Lead Modal - Compact */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="text-xl font-semibold">{editingLead ? 'Edit Lead' : 'Add Lead'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Name *</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
                <div><label className="block text-sm font-medium mb-1">Email *</label><input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Phone</label><input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
                <div><label className="block text-sm font-medium mb-1">Company</label><input type="text" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Source</label><select value={formData.source} onChange={e => setFormData({...formData, source: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="Website">Website</option><option value="Referral">Referral</option><option value="Social Media">Social Media</option><option value="Email Campaign">Email Campaign</option><option value="Cold Call">Cold Call</option><option value="Other">Other</option></select></div>
                <div><label className="block text-sm font-medium mb-1">Status</label><select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="New">New</option><option value="Contacted">Contacted</option><option value="Qualified">Qualified</option><option value="Lost">Lost</option></select></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Assigned To</label><select value={formData.assignedTo} onChange={e => setFormData({...formData, assignedTo: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="">Unassigned</option>{users.map(u => <option key={u._id} value={u._id}>{u.name || u.email}</option>)}</select></div>
              <div><label className="block text-sm font-medium mb-1">Notes</label><textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={3} className="w-full px-3 py-2 border rounded-lg" /></div>
              <div className="flex gap-3 pt-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Saving...' : 'Save Lead'}</Button></div>
            </form>
          </div>
        </div>
      )}

      {/* View Lead Modal */}
      {showViewModal && selectedLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full">
            <div className="flex justify-between items-center p-5 border-b"><h2 className="text-xl font-semibold">Lead Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-2 text-sm"><div className="text-gray-500">Name:</div><div className="font-medium">{selectedLead.name}</div><div className="text-gray-500">Email:</div><div>{selectedLead.email}</div><div className="text-gray-500">Phone:</div><div>{selectedLead.phone || '-'}</div><div className="text-gray-500">Company:</div><div>{selectedLead.company || '-'}</div><div className="text-gray-500">Source:</div><div>{selectedLead.source}</div><div className="text-gray-500">Status:</div><div><span className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadge(selectedLead.status)}`}>{selectedLead.status}</span></div><div className="text-gray-500">Assigned To:</div><div>{selectedLead.assignedTo?.name || 'Unassigned'}</div><div className="text-gray-500">Created:</div><div>{new Date(selectedLead.createdAt).toLocaleDateString()}</div><div className="text-gray-500">Notes:</div><div>{selectedLead.notes || '-'}</div></div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
