import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import Layout from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Plus, Download, Eye, CheckCircle, X, Search } from 'lucide-react';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPurchases();
    fetchProducts();
    fetchSuppliers();
  }, []);

  const fetchPurchases = async () => {
    try {
      const res = await api.get('/purchases');
      setPurchases(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };
  const fetchProducts = async () => {
    try {
      const res = await api.get('/inventory');
      setProducts(res.data.data);
    } catch (err) { console.error(err); }
  };
  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/suppliers');
      setSuppliers(res.data.data);
    } catch (err) { console.error(err); }
  };

  const addItem = (product) => {
    const existing = selectedItems.find(i => i.itemId === product._id);
    if (existing) {
      setSelectedItems(selectedItems.map(i => i.itemId === product._id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setSelectedItems([...selectedItems, {
        itemId: product._id,
        name: product.name,
        sku: product.sku,
        quantity: 1,
        unitPrice: product.costPrice || 0,
        currentStock: product.quantity
      }]);
    }
    setSearchTerm('');
  };

  const removeItem = (id) => setSelectedItems(selectedItems.filter(i => i.itemId !== id));
  const updateQuantity = (id, qty) => {
    if (qty < 1) return;
    setSelectedItems(selectedItems.map(i => i.itemId === id ? { ...i, quantity: qty } : i));
  };
  const updateUnitPrice = (id, price) => {
    setSelectedItems(selectedItems.map(i => i.itemId === id ? { ...i, unitPrice: price } : i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) { alert('Add at least one item'); return; }
    if (!selectedSupplier) { alert('Select a supplier'); return; }
    setSubmitting(true);
    try {
      await api.post('/purchases', {
        supplierId: selectedSupplier,
        items: selectedItems.map(i => ({ itemId: i.itemId, quantity: i.quantity, unitPrice: i.unitPrice }))
      });
      await fetchPurchases();
      setSelectedItems([]);
      setSelectedSupplier('');
      setShowModal(false);
    } catch (err) { alert('Failed to create purchase order'); } finally { setSubmitting(false); }
  };

  const downloadPDF = async (id, num) => {
    try {
      const res = await api.get(`/purchases/${id}/pdf`, { responseType: 'blob' });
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
      const res = await api.get(`/purchases/${id}`);
      setSelectedPurchase(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load details'); }
  };

  const createGoodsReceipt = (purchase) => {
    window.location.href = `/goods-receipts?purchaseOrderId=${purchase._id}`;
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
        <div><h1 className="text-2xl font-bold">Purchase Orders</h1><p className="text-sm text-gray-500">Manage supplier purchase orders</p></div>
        <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> New Purchase Order</Button>
      </div>

      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr><th className="p-3">PO #</th><th className="p-3">Supplier</th><th className="p-3">Items</th><th className="p-3">Total</th><th className="p-3">Date</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {purchases.map(po => (
                <tr key={po._id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-mono text-xs">{po.orderNumber}</td>
                  <td className="p-3">{po.supplierId?.name || 'Unknown'}</td>
                  <td className="p-3">{po.items?.length || 0} items</td>
                  <td className="p-3">${po.total?.toFixed(2)}</td>
                  <td className="p-3">{new Date(po.createdAt).toLocaleDateString()}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => viewDetails(po._id)} className="p-1 text-indigo-600" title="View"><Eye size={16} /></button>
                      <button onClick={() => createGoodsReceipt(po)} className="p-1 text-blue-600" title="Goods Receipt"><CheckCircle size={16} /></button>
                      <button onClick={() => downloadPDF(po._id, po.orderNumber)} className="p-1 text-green-600" title="PDF"><Download size={16} /></button>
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
            <div className="flex justify-between"><h2 className="text-lg font-semibold">New Purchase Order</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div><label className="text-sm">Supplier *</label><select value={selectedSupplier} onChange={e => setSelectedSupplier(e.target.value)} className="w-full p-2 border rounded"><option value="">Select supplier</option>{suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
              <div><label className="text-sm">Add Products</label><div className="relative"><Search className="absolute left-2 top-2 text-gray-400" size={16} /><input type="text" placeholder="Search products..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-8 p-2 border rounded" /></div></div>
              {searchTerm && <div className="border rounded max-h-48 overflow-auto">{filteredProducts.map(p => <div key={p._id} onClick={() => addItem(p)} className="p-2 hover:bg-gray-100 cursor-pointer flex justify-between"><span>{p.name}</span><span>Stock: {p.quantity}</span></div>)}</div>}
              {selectedItems.length > 0 && <div><label className="text-sm">Items</label>{selectedItems.map(item => <div key={item.itemId} className="flex justify-between items-center p-2 border-b"><div>{item.name}</div><div><input type="number" value={item.quantity} onChange={e => updateQuantity(item.itemId, parseInt(e.target.value))} min="1" className="w-20 p-1 border rounded text-center" /><input type="number" step="0.01" value={item.unitPrice} onChange={e => updateUnitPrice(item.itemId, parseFloat(e.target.value))} className="w-24 ml-2 p-1 border rounded text-center" placeholder="Price" /><button type="button" onClick={() => removeItem(item.itemId)} className="ml-2 text-red-600">Remove</button></div></div>)}</div>}
              <div className="flex justify-between font-semibold">Total: ${totalAmount.toFixed(2)}</div>
              <div className="flex gap-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Creating...' : 'Create Order'}</Button></div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && selectedPurchase && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Purchase Order Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
            <div className="mt-4 space-y-2"><p><strong>PO #:</strong> {selectedPurchase.orderNumber}</p><p><strong>Supplier:</strong> {selectedPurchase.supplierId?.name}</p><p><strong>Date:</strong> {new Date(selectedPurchase.createdAt).toLocaleDateString()}</p><p><strong>Status:</strong> {selectedPurchase.status}</p></div>
            <table className="w-full mt-4 text-sm"><thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead><tbody>{selectedPurchase.items?.map((item, idx) => (<tr key={idx} className="border-t"><td>{item.itemId?.name}</td><td className="text-center">{item.quantity}</td><td className="text-right">${item.unitPrice}</td><td className="text-right">${item.quantity * item.unitPrice}</td></tr>))}</tbody></table>
            <div className="mt-4 text-right font-bold">Total: ${selectedPurchase.total?.toFixed(2)}</div>
          </div>
        </div>
      )}
    </Layout>
  );
}
