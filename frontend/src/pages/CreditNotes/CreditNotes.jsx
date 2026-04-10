import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Download, Eye, X, Search } from 'lucide-react';

export default function CreditNotes() {
  const [creditNotes, setCreditNotes] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedCreditNote, setSelectedCreditNote] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [formData, setFormData] = useState({
    invoiceId: '',
    reason: '',
    lines: [],
    notes: '',
    restockItems: true
  });
  const [selectedItems, setSelectedItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCreditNotes();
    fetchInvoices();
    fetchProducts();
  }, []);

  const fetchCreditNotes = async () => {
    try {
      const res = await api.get('/credit-notes');
      setCreditNotes(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };
  const fetchInvoices = async () => {
    try {
      const res = await api.get('/invoices');
      setInvoices(res.data.data);
    } catch (err) { console.error(err); }
  };
  const fetchProducts = async () => {
    try {
      const res = await api.get('/inventory');
      setProducts(res.data.data);
    } catch (err) { console.error(err); }
  };

  const handleInvoiceSelect = async (invoiceId) => {
    if (!invoiceId) return;
    const inv = invoices.find(i => i._id === invoiceId);
    setSelectedInvoice(inv);
    const lines = inv.lines.map(line => ({
      itemId: line.itemId?._id,
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      total: line.total
    }));
    setSelectedItems(lines);
    setFormData({ ...formData, invoiceId, lines });
  };

  const addManualItem = () => {
    setSelectedItems([...selectedItems, {
      itemId: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      total: 0
    }]);
  };

  const updateItem = (idx, field, value) => {
    const newItems = [...selectedItems];
    newItems[idx][field] = value;
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[idx].total = (newItems[idx].quantity || 0) * (newItems[idx].unitPrice || 0);
    }
    setSelectedItems(newItems);
    setFormData({ ...formData, lines: newItems });
  };

  const removeItem = (idx) => {
    const newItems = selectedItems.filter((_, i) => i !== idx);
    setSelectedItems(newItems);
    setFormData({ ...formData, lines: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.invoiceId) { alert('Select an invoice'); return; }
    if (!formData.reason) { alert('Enter reason'); return; }
    if (selectedItems.length === 0) { alert('Add at least one item'); return; }
    setSubmitting(true);
    try {
      await api.post('/credit-notes', {
        invoiceId: formData.invoiceId,
        reason: formData.reason,
        lines: selectedItems,
        notes: formData.notes,
        restockItems: formData.restockItems
      });
      await fetchCreditNotes();
      setShowModal(false);
      resetForm();
    } catch (err) { alert('Failed to create credit note'); } finally { setSubmitting(false); }
  };

  const resetForm = () => {
    setSelectedInvoice(null);
    setSelectedItems([]);
    setFormData({ invoiceId: '', reason: '', lines: [], notes: '', restockItems: true });
  };

  const downloadPDF = async (id, num) => {
    try {
      const res = await api.get(`/credit-notes/${id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${num}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { console.error(err); }
  };

  const viewCreditNote = async (id) => {
    try {
      const res = await api.get(`/credit-notes/${id}`);
      setSelectedCreditNote(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load details'); }
  };

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Credit Notes</h1><p className="text-sm text-gray-500">Manage customer credit notes and returns</p></div>
        <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> Create Credit Note</Button>
      </div>

      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr><th className="p-3">CN #</th><th className="p-3">Invoice</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3">Total</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {creditNotes.map(cn => (
                <tr key={cn._id} className="border-b hover:bg-gray-50">
                  <td className="p-3 font-mono text-xs">{cn.creditNoteNumber}</td>
                  <td className="p-3">{cn.invoiceId?.invoiceNumber}</td>
                  <td className="p-3">{cn.customerName}</td>
                  <td className="p-3">{new Date(cn.date).toLocaleDateString()}</td>
                  <td className="p-3">${cn.total.toFixed(2)}</td>
                  <td className="p-3"><span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">{cn.status}</span></td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button onClick={() => viewCreditNote(cn._id)} className="p-1 text-indigo-600"><Eye size={16} /></button>
                      <button onClick={() => downloadPDF(cn._id, cn.creditNoteNumber)} className="p-1 text-green-600"><Download size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent></Card>

      {/* Create Credit Note Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-3xl w-full max-h-[90vh] overflow-auto p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Create Credit Note</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div><label className="text-sm">Invoice *</label><select className="w-full p-2 border rounded" value={formData.invoiceId} onChange={e => handleInvoiceSelect(e.target.value)}><option value="">Select Invoice</option>{invoices.map(inv => <option key={inv._id} value={inv._id}>{inv.invoiceNumber} - {inv.customerName} - ${inv.total}</option>)}</select></div>
              <div><label className="text-sm">Reason *</label><input type="text" value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full p-2 border rounded" placeholder="e.g., Product defect, Wrong item, Customer return" required /></div>
              <div><label className="text-sm">Items (credit lines)</label><button type="button" onClick={addManualItem} className="text-xs text-indigo-600 mb-2">+ Add Item</button>{selectedItems.map((item, idx) => <div key={idx} className="flex gap-2 mb-2 items-center"><input type="text" placeholder="Description" value={item.description} onChange={e => updateItem(idx, 'description', e.target.value)} className="flex-1 p-1 border rounded" /><input type="number" placeholder="Qty" value={item.quantity} onChange={e => updateItem(idx, 'quantity', parseFloat(e.target.value))} className="w-20 p-1 border rounded" /><input type="number" placeholder="Price" value={item.unitPrice} onChange={e => updateItem(idx, 'unitPrice', parseFloat(e.target.value))} className="w-24 p-1 border rounded" /><button type="button" onClick={() => removeItem(idx)} className="text-red-600">X</button></div>)}</div>
              <div><label className="text-sm">Notes (optional)</label><textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={2} className="w-full p-2 border rounded" /></div>
              <div><label className="flex items-center gap-2"><input type="checkbox" checked={formData.restockItems} onChange={e => setFormData({...formData, restockItems: e.target.checked})} /> Restock returned items (increase inventory)</label></div>
              <div className="flex gap-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Creating...' : 'Create Credit Note'}</Button></div>
            </form>
          </div>
        </div>
      )}

      {/* View Credit Note Modal */}
      {showViewModal && selectedCreditNote && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full p-5">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">Credit Note Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
            <div className="mt-4 space-y-2">
              <p><strong>Credit Note #:</strong> {selectedCreditNote.creditNoteNumber}</p>
              <p><strong>Invoice #:</strong> {selectedCreditNote.invoiceId?.invoiceNumber}</p>
              <p><strong>Customer:</strong> {selectedCreditNote.customerName}</p>
              <p><strong>Date:</strong> {new Date(selectedCreditNote.date).toLocaleDateString()}</p>
              <p><strong>Reason:</strong> {selectedCreditNote.reason}</p>
              <p><strong>Status:</strong> {selectedCreditNote.status}</p>
            </div>
            <table className="w-full mt-4 text-sm">
              <thead className="bg-gray-50"><tr><th className="p-2">Item</th><th className="p-2">Qty</th><th className="p-2">Unit Price</th><th className="p-2">Total</th></tr></thead>
              <tbody>
                {selectedCreditNote.lines?.map((line, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="p-2">{line.description}</td>
                    <td className="p-2 text-center">{line.quantity}</td>
                    <td className="p-2 text-right">${line.unitPrice?.toFixed(2)}</td>
                    <td className="p-2 text-right">${line.total?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="border-t font-bold"><td colSpan="3" className="p-2 text-right">Total Credit:</td><td className="p-2 text-right">${selectedCreditNote.total?.toFixed(2)}</td></tr></tfoot>
            </table>
            {selectedCreditNote.notes && <div className="mt-4 p-2 bg-gray-50 rounded"><strong>Notes:</strong> {selectedCreditNote.notes}</div>}
          </div>
        </div>
      )}
    </Layout>
  );
}
