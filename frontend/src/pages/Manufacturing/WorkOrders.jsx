import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Eye, Play, CheckCircle, X, Search } from 'lucide-react';

export default function WorkOrders() {
  const [workOrders, setWorkOrders] = useState([]);
  const [boms, setBoms] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [formData, setFormData] = useState({
    bomId: '',
    quantity: 1,
    scheduledStartDate: '',
    scheduledEndDate: '',
    salesOrderId: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchWorkOrders();
    fetchBOMs();
    fetchSalesOrders();
  }, []);

  const fetchWorkOrders = async () => {
    try {
      const res = await api.get('/work-orders');
      setWorkOrders(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchBOMs = async () => {
    try {
      const res = await api.get('/boms');
      setBoms(res.data.data);
    } catch (err) { console.error(err); }
  };

  const fetchSalesOrders = async () => {
    try {
      const res = await api.get('/sales');
      setSalesOrders(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.bomId) { alert('Select a BOM'); return; }
    if (!formData.quantity || formData.quantity < 1) { alert('Enter valid quantity'); return; }
    setSubmitting(true);
    try {
      await api.post('/work-orders', formData);
      await fetchWorkOrders();
      setShowModal(false);
      setFormData({ bomId: '', quantity: 1, scheduledStartDate: '', scheduledEndDate: '', salesOrderId: '', notes: '' });
    } catch (err) { alert('Failed to create work order'); } finally { setSubmitting(false); }
  };

  const startProduction = async (id) => {
    if (confirm('Start production for this work order? Materials will be reserved.')) {
      try {
        await api.post(`/work-orders/${id}/start`);
        fetchWorkOrders();
      } catch (err) { alert(err.response?.data?.message || 'Failed to start production'); }
    }
  };

  const completeProduction = async (id) => {
    const qty = prompt('Enter completed quantity:');
    if (!qty || parseFloat(qty) <= 0) return;
    try {
      await api.post(`/work-orders/${id}/complete`, { completedQuantity: parseFloat(qty) });
      fetchWorkOrders();
    } catch (err) { alert('Failed to complete production'); }
  };

  const cancelWorkOrder = async (id) => {
    if (confirm('Cancel this work order?')) {
      await api.post(`/work-orders/${id}/cancel`);
      fetchWorkOrders();
    }
  };

  const viewWorkOrder = async (id) => {
    try {
      const res = await api.get(`/work-orders/${id}`);
      setSelectedOrder(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load work order details'); }
  };

  const getStatusBadge = (status) => {
    const colors = { DRAFT: 'bg-gray-100 text-gray-700', PLANNED: 'bg-blue-100 text-blue-700', IN_PROGRESS: 'bg-yellow-100 text-yellow-700', COMPLETED: 'bg-green-100 text-green-700', CANCELLED: 'bg-red-100 text-red-700' };
    return <span className={`px-2 py-1 rounded-full text-xs ${colors[status] || 'bg-gray-100'}`}>{status}</span>;
  };

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Work Orders</h1><p className="text-sm text-gray-500">Manage production work orders</p></div>
        <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> Create Work Order</Button>
      </div>

      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr>
              <th className="p-3">WO #</th><th className="p-3">Product</th><th className="p-3">Qty</th><th className="p-3">Completed</th><th className="p-3">Status</th><th className="p-3">Actions</th>
            </tr></thead>
            <tbody>
              {workOrders.map(wo => (
                <tr key={wo._id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-mono text-xs">{wo.workOrderNumber}</td>
                  <td className="p-3">{wo.productName}</td>
                  <td className="p-3">{wo.quantity}</td>
                  <td className="p-3">{wo.completedQuantity || 0}</td>
                  <td className="p-3">{getStatusBadge(wo.status)}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => viewWorkOrder(wo._id)} className="p-1 text-indigo-600"><Eye size={16} /></button>
                      {wo.status === 'PLANNED' && <button onClick={() => startProduction(wo._id)} className="p-1 text-green-600"><Play size={16} /></button>}
                      {wo.status === 'IN_PROGRESS' && <button onClick={() => completeProduction(wo._id)} className="p-1 text-blue-600"><CheckCircle size={16} /></button>}
                      {(wo.status === 'PLANNED' || wo.status === 'IN_PROGRESS') && <button onClick={() => cancelWorkOrder(wo._id)} className="p-1 text-red-600"><X size={16} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>

      {/* Create Work Order Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Create Work Order</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div><label className="text-sm">BOM *</label><select value={formData.bomId} onChange={e => setFormData({...formData, bomId: e.target.value})} className="w-full p-2 border rounded" required><option value="">Select BOM</option>{boms.map(b => <option key={b._id} value={b._id}>{b.name} - {b.productId?.name}</option>)}</select></div>
              <div><label className="text-sm">Quantity *</label><input type="number" step="1" value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)})} className="w-full p-2 border rounded" min="1" required /></div>
              <div><label className="text-sm">Sales Order (optional)</label><select value={formData.salesOrderId} onChange={e => setFormData({...formData, salesOrderId: e.target.value})} className="w-full p-2 border rounded"><option value="">None</option>{salesOrders.map(so => <option key={so._id} value={so._id}>{so.orderNumber} - {so.customerName}</option>)}</select></div>
              <div><label className="text-sm">Start Date</label><input type="date" value={formData.scheduledStartDate} onChange={e => setFormData({...formData, scheduledStartDate: e.target.value})} className="w-full p-2 border rounded" /></div>
              <div><label className="text-sm">End Date</label><input type="date" value={formData.scheduledEndDate} onChange={e => setFormData({...formData, scheduledEndDate: e.target.value})} className="w-full p-2 border rounded" /></div>
              <div><label className="text-sm">Notes</label><textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={2} className="w-full p-2 border rounded" /></div>
              <div className="flex gap-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Creating...' : 'Create Work Order'}</Button></div>
            </form>
          </div>
        </div>
      )}

      {/* View Work Order Modal */}
      {showViewModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-3xl w-full p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Work Order Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
            <div className="mt-4"><p><strong>WO #:</strong> {selectedOrder.workOrderNumber}</p><p><strong>Product:</strong> {selectedOrder.productName}</p><p><strong>BOM:</strong> {selectedOrder.bomId?.name}</p><p><strong>Quantity:</strong> {selectedOrder.quantity}</p><p><strong>Completed:</strong> {selectedOrder.completedQuantity || 0}</p><p><strong>Status:</strong> {selectedOrder.status}</p></div>
            <h3 className="font-semibold mt-4">Materials Required</h3>
            <table className="w-full mt-2 text-sm"><thead className="bg-gray-50"><tr><th className="p-2">Item</th><th className="p-2">Planned</th><th className="p-2">Actual</th><th className="p-2">UoM</th></tr></thead>
            <tbody>{selectedOrder.materials?.map((mat, idx) => (<tr key={idx} className="border-t"><td className="p-2">{mat.itemId?.name}</td><td className="p-2">{mat.plannedQuantity}</td><td className="p-2">{mat.actualQuantity || 0}</td><td className="p-2">{mat.unitOfMeasure}</td></tr>))}</tbody></table>
            {selectedOrder.notes && <div className="mt-4 p-2 bg-gray-50 rounded"><strong>Notes:</strong> {selectedOrder.notes}</div>}
          </div>
        </div>
      )}
    </Layout>
  );
}
