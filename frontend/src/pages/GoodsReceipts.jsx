import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Layout from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Plus, Eye, Download, CheckCircle, X } from 'lucide-react';

export default function GoodsReceipts() {
  const [receipts, setReceipts] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [formData, setFormData] = useState({ items: [], invoiceNo: '', vehicleNo: '', driverName: '', warehouseLocation: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const poId = params.get('purchaseOrderId');
    if (poId) {
      setSelectedOrderId(poId);
      fetchPurchaseOrder(poId);
      setShowModal(true);
    }
    fetchReceipts();
    fetchPurchaseOrders();
  }, []);

  const fetchReceipts = async () => {
    try {
      const res = await api.get('/goods-receipts');
      setReceipts(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };
  const fetchPurchaseOrders = async () => {
    try {
      const res = await api.get('/purchases');
      setPurchaseOrders(res.data.data);
    } catch (err) { console.error(err); }
  };
  const fetchPurchaseOrder = async (id) => {
    try {
      const res = await api.get(`/purchases/${id}`);
      const po = res.data.data;
      setSelectedOrder(po);
      setFormData({
        items: po.items.map(item => ({
          itemId: item.itemId._id,
          orderedQuantity: item.quantity,
          receivedQuantity: item.quantity,
          pendingQuantity: 0,
          acceptedQuantity: item.quantity,
          rejectedQuantity: 0
        })),
        invoiceNo: '',
        vehicleNo: '',
        driverName: '',
        warehouseLocation: '',
        notes: ''
      });
    } catch (err) { console.error(err); }
  };

  const handleOrderSelect = async (orderId) => {
    if (!orderId) return;
    const po = purchaseOrders.find(o => o._id === orderId);
    setSelectedOrder(po);
    setFormData({
      items: po.items.map(item => ({
        itemId: item.itemId._id,
        orderedQuantity: item.quantity,
        receivedQuantity: item.quantity,
        pendingQuantity: 0,
        acceptedQuantity: item.quantity,
        rejectedQuantity: 0
      })),
      invoiceNo: '',
      vehicleNo: '',
      driverName: '',
      warehouseLocation: '',
      notes: ''
    });
  };

  const updateItemQty = (idx, value) => {
    const newItems = [...formData.items];
    newItems[idx].receivedQuantity = parseInt(value) || 0;
    newItems[idx].pendingQuantity = newItems[idx].orderedQuantity - newItems[idx].receivedQuantity;
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSubmitting(true);
    try {
      await api.post('/goods-receipts', {
        purchaseOrderId: selectedOrder._id,
        items: formData.items,
        invoiceNo: formData.invoiceNo,
        vehicleNo: formData.vehicleNo,
        driverName: formData.driverName,
        warehouseLocation: formData.warehouseLocation,
        notes: formData.notes
      });
      await fetchReceipts();
      setShowModal(false);
      setSelectedOrder(null);
      setSelectedOrderId('');
    } catch (err) { alert('Failed to create goods receipt'); } finally { setSubmitting(false); }
  };

  const downloadPDF = async (id, num) => {
    try {
      const res = await api.get(`/goods-receipts/${id}/pdf`, { responseType: 'blob' });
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
        <div><h1 className="text-2xl font-bold">Goods Receipt Notes</h1><p className="text-sm text-gray-500">Manage purchase order receipts</p></div>
        <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> Create GRN</Button>
      </div>

      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr><th className="p-3">GRN #</th><th className="p-3">PO #</th><th className="p-3">Supplier</th><th className="p-3">Date</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {receipts.map(grn => (
                <tr key={grn._id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-mono text-xs">{grn.receiptNumber}</td>
                  <td className="p-3">{grn.purchaseOrderId?.orderNumber}</td>
                  <td className="p-3">{grn.supplierName}</td>
                  <td className="p-3">{new Date(grn.receiptDate).toLocaleDateString()}</td>
                  <td className="p-3"><span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">{grn.status}</span></td>
                  <td className="p-3"><button onClick={() => downloadPDF(grn._id, grn.receiptNumber)} className="p-1 text-indigo-600"><Download size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Create Goods Receipt</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
            <div className="mt-4 space-y-4">
              <select className="w-full p-2 border rounded" value={selectedOrderId} onChange={e => { setSelectedOrderId(e.target.value); handleOrderSelect(e.target.value); }}><option value="">Select Purchase Order</option>{purchaseOrders.map(po => <option key={po._id} value={po._id}>{po.orderNumber} - {po.supplierId?.name}</option>)}</select>
              {selectedOrder && (
                <>
                  <div><label>Invoice No.</label><input type="text" value={formData.invoiceNo} onChange={e => setFormData({...formData, invoiceNo: e.target.value})} className="w-full p-2 border rounded" /></div>
                  <div><label>Vehicle No</label><input type="text" value={formData.vehicleNo} onChange={e => setFormData({...formData, vehicleNo: e.target.value})} className="w-full p-2 border rounded" /></div>
                  <div><label>Driver Name</label><input type="text" value={formData.driverName} onChange={e => setFormData({...formData, driverName: e.target.value})} className="w-full p-2 border rounded" /></div>
                  <div><label>Warehouse</label><input type="text" value={formData.warehouseLocation} onChange={e => setFormData({...formData, warehouseLocation: e.target.value})} className="w-full p-2 border rounded" placeholder="Main Warehouse" /></div>
                  <div><label>Items Received</label>{formData.items.map((item, idx) => <div key={idx} className="flex gap-2 items-center mb-2"><span className="flex-1">{item.itemId?.name || 'Product'}</span><input type="number" value={item.receivedQuantity} onChange={e => updateItemQty(idx, e.target.value)} min="0" max={item.orderedQuantity} className="w-24 p-1 border rounded" /> / {item.orderedQuantity}</div>)}</div>
                  <textarea placeholder="Notes" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={2} className="w-full p-2 border rounded" />
                  <div className="flex gap-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button onClick={handleSubmit} disabled={submitting} className="flex-1">{submitting ? 'Creating...' : 'Create GRN'}</Button></div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
