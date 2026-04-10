import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Eye, CheckCircle, XCircle, X } from 'lucide-react';

export default function LeaveRequests() {
  const [requests, setRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchRequests();
    fetchEmployees();
    fetchLeaveTypes();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/leave-requests');
      setRequests(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/employees');
      setEmployees(res.data.data);
    } catch (err) { console.error(err); }
  };

  const fetchLeaveTypes = async () => {
    try {
      const res = await api.get('/leave-types');
      setLeaveTypes(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.leaveTypeId || !formData.startDate || !formData.endDate) {
      alert('Please fill all required fields');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/leave-requests', {
        employeeId: formData.employeeId,
        leaveTypeId: formData.leaveTypeId,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        reason: formData.reason
      });
      await fetchRequests();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ employeeId: '', leaveTypeId: '', startDate: '', endDate: '', reason: '' });
  };

  const approveRequest = async (id) => {
    if (confirm('Approve this leave request?')) {
      await api.post(`/leave-requests/${id}/approve`);
      fetchRequests();
    }
  };

  const rejectRequest = async (id) => {
    if (confirm('Reject this leave request?')) {
      await api.post(`/leave-requests/${id}/reject`);
      fetchRequests();
    }
  };

  const cancelRequest = async (id) => {
    if (confirm('Cancel this leave request?')) {
      await api.post(`/leave-requests/${id}/cancel`);
      fetchRequests();
    }
  };

  const viewRequest = async (id) => {
    try {
      const res = await api.get(`/leave-requests/${id}`);
      setSelectedRequest(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load details'); }
  };

  const getStatusBadge = (status) => {
    const colors = { Pending: 'bg-yellow-100 text-yellow-800', Approved: 'bg-green-100 text-green-800', Rejected: 'bg-red-100 text-red-800', Cancelled: 'bg-gray-100 text-gray-800' };
    return colors[status] || 'bg-gray-100';
  };

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6"><div><h1 className="text-2xl font-bold">Leave Requests</h1><p className="text-sm text-gray-500">Manage employee leave requests</p></div><Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> Request Leave</Button></div>

      <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 dark:bg-gray-800 border-b"><tr><th className="text-left px-4 py-3">Employee</th><th className="text-left px-4 py-3">Leave Type</th><th className="text-left px-4 py-3">Start Date</th><th className="text-left px-4 py-3">End Date</th><th className="text-left px-4 py-3">Status</th><th className="text-left px-4 py-3">Actions</th></tr></thead><tbody>
        {requests.length === 0 ? <tr><td colSpan="6" className="text-center py-8">No leave requests found</td></tr> : requests.map(req => (
          <tr key={req._id} className="border-b hover:bg-gray-50"><td className="px-4 py-3">{req.employeeId?.name}</td><td className="px-4 py-3">{req.leaveTypeId?.name}</td><td className="px-4 py-3">{new Date(req.startDate).toLocaleDateString()}</td><td className="px-4 py-3">{new Date(req.endDate).toLocaleDateString()}</td><td className="px-4 py-3"><span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(req.status)}`}>{req.status}</span></td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => viewRequest(req._id)} className="p-1.5 rounded-lg text-indigo-600"><Eye size={16} /></button>{req.status === 'Pending' && (<><button onClick={() => approveRequest(req._id)} className="p-1.5 rounded-lg text-green-600"><CheckCircle size={16} /></button><button onClick={() => rejectRequest(req._id)} className="p-1.5 rounded-lg text-red-600"><XCircle size={16} /></button></>)}{req.status === 'Pending' && <button onClick={() => cancelRequest(req._id)} className="p-1.5 rounded-lg text-gray-600"><X size={16} /></button>}</div></td></tr>
        ))}
      </tbody></table></div></CardContent></Card>

      {showModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"><div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-xl font-semibold">Request Leave</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
      <form onSubmit={handleSubmit} className="space-y-4"><div><label className="block text-sm font-medium mb-1">Employee *</label><select value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required><option value="">Select Employee</option>{employees.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}</select></div>
      <div><label className="block text-sm font-medium mb-1">Leave Type *</label><select value={formData.leaveTypeId} onChange={e => setFormData({...formData, leaveTypeId: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required><option value="">Select Leave Type</option>{leaveTypes.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}</select></div>
      <div><label className="block text-sm font-medium mb-1">Start Date *</label><input type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
      <div><label className="block text-sm font-medium mb-1">End Date *</label><input type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
      <div><label className="block text-sm font-medium mb-1">Reason</label><textarea value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} rows={3} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div className="flex gap-3 pt-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Submitting...' : 'Submit Request'}</Button></div></form></div></div>)}

      {showViewModal && selectedRequest && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"><div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-xl font-semibold">Leave Request Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
      <div className="space-y-2"><p><strong>Employee:</strong> {selectedRequest.employeeId?.name}</p><p><strong>Leave Type:</strong> {selectedRequest.leaveTypeId?.name}</p><p><strong>Start Date:</strong> {new Date(selectedRequest.startDate).toLocaleDateString()}</p><p><strong>End Date:</strong> {new Date(selectedRequest.endDate).toLocaleDateString()}</p><p><strong>Status:</strong> {selectedRequest.status}</p><p><strong>Reason:</strong> {selectedRequest.reason || '-'}</p>{selectedRequest.approvedBy && <p><strong>Approved/Rejected By:</strong> {selectedRequest.approvedBy?.name}</p>}{selectedRequest.approvedAt && <p><strong>Decision Date:</strong> {new Date(selectedRequest.approvedAt).toLocaleDateString()}</p>}</div></div></div>)}
    </Layout>
  );
}
