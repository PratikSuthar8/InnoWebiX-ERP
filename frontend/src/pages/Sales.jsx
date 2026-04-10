import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import Layout from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Plus, Download, Eye, Truck, X, Search } from 'lucide-react';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [formData, setFormData] = useState({ customerName: '', items: [] });
  const [selectedItems, setSelectedItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const res = await api.get('/sales');
      setSales(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };
  const fetchProducts = async () => {
    try {
      const res = await api.get('/inventory');
      setProducts(res.data.data);
    } catch (err) { console.error(err); }
  };

  const addItem = (product) => {
    const existing = selectedItems.find(i => i.itemId === product._id);
    if (existing) {
      if (existing.quantity + 1 > existing.availableStock) {
        alert(`Only ${existing.availableStock} units available`);
        return;
      }
      setSelectedItems(selectedItems.map(i =>
        i.itemId === product._id ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setSelectedItems([...selectedItems, {
        itemId: product._id,
        name: product.name,
        sku: product.sku,
        quantity: 1,
        unitPrice: product.sellingPrice,
        availableStock: product.quantity
      }]);
    }
    setSearchTerm('');
  };

  const removeItem = (itemId) => setSelectedItems(selectedItems.filter(i => i.itemId !== itemId));
  const updateQuantity = (itemId, quantity) => {
    if (quantity < 1) return;
    const item = selectedItems.find(i => i.itemId === itemId);
    if (quantity > item.availableStock) {
      alert(`Only ${item.availableStock} units available`);
      return;
    }
    setSelectedItems(selectedItems.map(i => i.itemId === itemId ? { ...i, quantity } : i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) { alert('Add at least one item'); return; }
    if (!formData.customerName.trim()) { alert('Enter customer name'); return; }
    setSubmitting(true);
    try {
      await api.post('/sales', {
        customerName: formData.customerName,
        items: selectedItems.map(i => ({ itemId: i.itemId, quantity: i.quantity, unitPrice: i.unitPrice }))
      });
      await fetchSales();
      setSelectedItems([]);
      setFormData({ customerName: '', items: [] });
      setShowModal(false);
    } catch (err) { alert('Failed to create sale'); } finally { setSubmitting(false); }
  };

  const downloadPDF = async (id, num) => {
    try {
      const res = await api.get(`/sales/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${num}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { console.error(err); }
  };

  const viewDetails = async (id) => {
    try {
      const res = await api.get(`/sales/${id}`);
      setSelectedSale(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load details'); }
  };

  const createDeliveryNote = (sale) => {
    window.location.href = `/deliveries?salesOrderId=${sale._id}`;
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalAmount = selectedItems.reduce((s, i) => s + i.quantity * i.unitPrice, 0);

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Sales Orders</h1><p className="text-sm text-gray-500">Manage customer sales orders</p></div>
        <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> New Sale</Button>
      </div>

      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr><th className="p-3">SO #</th><th className="p-3">Customer</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Date</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {sales.map(sale => (
                <tr key={sale._id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-mono text-xs">{sale.orderNumber}</td>
                  <td className="p-3">{sale.customerName}</td>
                  <td className="p-3">{sale.items?.length || 0} items</td>
                  <td className="p-3">${sale.total?.toFixed(2)}</td>
                  <td className="p-3">{new Date(sale.createdAt).toLocaleDateString()}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => viewDetails(sale._id)} className="p-1 text-indigo-600" title="View"><Eye size={16} /></button>
                      <button onClick={() => createDeliveryNote(sale)} className="p-1 text-blue-600" title="Delivery Note"><Truck size={16} /></button>
                      <button onClick={() => downloadPDF(sale._id, sale.orderNumber)} className="p-1 text-green-600" title="PDF"><Download size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-auto p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">New Sales Order</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div><label className="text-sm">Customer Name *</label><input type="text" value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} className="w-full p-2 border rounded" required /></div>
              <div><label className="text-sm">Add Products</label><div className="relative"><Search className="absolute left-2 top-2 text-gray-400" size={16} /><input type="text" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-8 p-2 border rounded" /></div></div>
              {searchTerm && <div className="border rounded max-h-48 overflow-auto">{filteredProducts.map(p => <div key={p._id} onClick={() => addItem(p)} className="p-2 hover:bg-gray-100 cursor-pointer flex justify-between"><span>{p.name}</span><span>${p.sellingPrice}</span></div>)}</div>}
              {selectedItems.length > 0 && <div><label className="text-sm">Items</label>{selectedItems.map(item => <div key={item.itemId} className="flex justify-between items-center p-2 border-b"><div>{item.name}<div className="text-xs text-gray-500">${item.unitPrice} each</div></div><div><input type="number" value={item.quantity} onChange={e => updateQuantity(item.itemId, parseInt(e.target.value))} min="1" max={item.availableStock} className="w-20 p-1 border rounded text-center" /><button type="button" onClick={() => removeItem(item.itemId)} className="ml-2 text-red-600">Remove</button></div></div>)}</div>}
              <div className="flex justify-between font-semibold">Total: ${totalAmount.toFixed(2)}</div>
              <div className="flex gap-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Creating...' : 'Create Order'}</Button></div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && selectedSale && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Sales Order Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
            <div className="mt-4 space-y-2"><p><strong>Order #:</strong> {selectedSale.orderNumber}</p><p><strong>Customer:</strong> {selectedSale.customerName}</p><p><strong>Date:</strong> {new Date(selectedSale.createdAt).toLocaleDateString()}</p><p><strong>Status:</strong> {selectedSale.status}</p></div>
            <table className="w-full mt-4 text-sm"><thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead><tbody>{selectedSale.items?.map((item, idx) => (<tr key={idx} className="border-t"><td>{item.itemId?.name}</td><td>{item.quantity}</td><td>${item.unitPrice}</td><td>${item.quantity * item.unitPrice}</td></tr>))}</tbody></table>
            <div className="mt-4 text-right font-bold">Total: ${selectedSale.total?.toFixed(2)}</div>
          </div>
        </div>
      )}
    </Layout>
  );
}
