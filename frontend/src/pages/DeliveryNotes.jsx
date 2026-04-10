import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Layout from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Plus, Eye, Download, Truck, X } from 'lucide-react';

export default function DeliveryNotes() {
  const [deliveries, setDeliveries] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [formData, setFormData] = useState({ items: [], vehicleNo: '', driverName: '', remarks: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const soId = params.get('salesOrderId');
    if (soId) {
      setSelectedOrderId(soId);
      fetchSalesOrder(soId);
      setShowModal(true);
    }
    fetchDeliveries();
    fetchSalesOrders();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const res = await api.get('/deliveries');
      setDeliveries(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };
  const fetchSalesOrders = async () => {
    try {
      const res = await api.get('/sales');
      setSalesOrders(res.data.data);
    } catch (err) { console.error(err); }
  };
  const fetchSalesOrder = async (id) => {
    try {
      const res = await api.get(`/sales/${id}`);
      const so = res.data.data;
      setSelectedOrder(so);
      setFormData({
        items: so.items.map(item => ({
          itemId: item.itemId._id,
          orderedQuantity: item.quantity,
          deliveredQuantity: item.quantity,
          pendingQuantity: 0
        })),
        vehicleNo: '',
        driverName: '',
        remarks: ''
      });
    } catch (err) { console.error(err); }
  };

  const handleOrderSelect = async (orderId) => {
    if (!orderId) return;
    const so = salesOrders.find(o => o._id === orderId);
    setSelectedOrder(so);
    setFormData({
      items: so.items.map(item => ({
        itemId: item.itemId._id,
        orderedQuantity: item.quantity,
        deliveredQuantity: item.quantity,
        pendingQuantity: 0
      })),
      vehicleNo: '',
      driverName: '',
      remarks: ''
    });
  };

  const updateItemQty = (idx, value) => {
    const newItems = [...formData.items];
    newItems[idx].deliveredQuantity = parseInt(value) || 0;
    newItems[idx].pendingQuantity = newItems[idx].orderedQuantity - newItems[idx].deliveredQuantity;
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmitting(true);
    try {
      await api.post('/deliveries', {
        salesOrderId: selectedOrder._id,
        items: formData.items,
        vehicleNo: formData.vehicleNo,
        driverName: formData.driverName,
        remarks: formData.remarks
      });
      await fetchDeliveries();
      setShowModal(false);
      setSelectedOrder(null);
      setSelectedOrderId('');
    } catch (err) { alert('Failed to create delivery note'); } finally { setSubmitting(false); }
  };

  const viewDelivery = async (id) => { /* optional view modal */ };
  const downloadPDF = async (id, num) => {
    try {
      const res = await api.get(`/deliveries/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${num}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { console.error(err); }
  };

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Delivery Notes</h1><p className="text-sm text-gray-500">Manage sales order deliveries</p></div>
        <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> Create Delivery Note</Button>
      </div>

      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr><th className="p-3">DN #</th><th className="p-3">SO #</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {deliveries.map(dn => (
                <tr key={dn._id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-mono text-xs">{dn.deliveryNumber}</td>
                  <td className="p-3">{dn.salesOrderId?.orderNumber}</td>
                  <td className="p-3">{dn.customerName}</td>
                  <td className="p-3">{new Date(dn.deliveryDate).toLocaleDateString()}</td>
                  <td className="p-3"><span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">{dn.status}</span></td>
                  <td className="p-3"><button onClick={() => downloadPDF(dn._id, dn.deliveryNumber)} className="p-1 text-indigo-600"><Download size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Create Delivery Note</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
            <div className="mt-4 space-y-4">
              <select className="w-full p-2 border rounded" value={selectedOrderId} onChange={e => { setSelectedOrderId(e.target.value); handleOrderSelect(e.target.value); }}><option value="">Select Sales Order</option>{salesOrders.map(so => <option key={so._id} value={so._id}>{so.orderNumber} - {so.customerName}</option>)}</select>
              {selectedOrder && (
                <>
                  <div><label>Vehicle No</label><input type="text" value={formData.vehicleNo} onChange={e => setFormData({...formData, vehicleNo: e.target.value})} className="w-full p-2 border rounded" /></div>
                  <div><label>Driver Name</label><input type="text" value={formData.driverName} onChange={e => setFormData({...formData, driverName: e.target.value})} className="w-full p-2 border rounded" /></div>
                  <div><label>Items</label>{formData.items.map((item, idx) => <div key={idx} className="flex gap-2 items-center mb-2"><span className="flex-1">{item.itemId?.name || 'Product'}</span><input type="number" value={item.deliveredQuantity} onChange={e => updateItemQty(idx, e.target.value)} min="0" max={item.orderedQuantity} className="w-24 p-1 border rounded" /> / {item.orderedQuantity}</div>)}</div>
                  <textarea placeholder="Remarks" value={formData.remarks} onChange={e => setFormData({...formData, remarks: e.target.value})} rows={2} className="w-full p-2 border rounded" />
                  <div className="flex gap-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button onClick={handleSubmit} disabled={submitting} className="flex-1">{submitting ? 'Creating...' : 'Create'}</Button></div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
