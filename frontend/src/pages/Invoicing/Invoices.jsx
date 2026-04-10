import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Download, DollarSign, TrendingUp } from 'lucide-react';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Payment due within 30 days');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paymentRef, setPaymentRef] = useState('');
  const [agingData, setAgingData] = useState(null);
  const [showAging, setShowAging] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, soRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/sales')
      ]);
      setInvoices(invRes.data.data);
      setSalesOrders(soRes.data.data);
      calculateAging(invRes.data.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAging = (invList) => {
    const today = new Date();
    const aging = {
      current: 0,
      days1_30: 0,
      days31_60: 0,
      days61_90: 0,
      days90plus: 0,
      totalOutstanding: 0
    };
    
    invList.forEach(inv => {
      if (inv.status === 'PAID' || inv.status === 'CANCELLED') return;
      const due = new Date(inv.dueDate);
      const diffDays = Math.ceil((today - due) / (1000 * 60 * 60 * 24));
      const outstanding = inv.total - inv.amountPaid;
      aging.totalOutstanding += outstanding;
      
      if (diffDays <= 0) aging.current += outstanding;
      else if (diffDays <= 30) aging.days1_30 += outstanding;
      else if (diffDays <= 60) aging.days31_60 += outstanding;
      else if (diffDays <= 90) aging.days61_90 += outstanding;
      else aging.days90plus += outstanding;
    });
    setAgingData(aging);
  };

  const createInvoice = async () => {
    if (!selectedOrder || !dueDate) {
      alert('Please select a sales order and due date');
      return;
    }
    try {
      await api.post('/invoices', { salesOrderId: selectedOrder, dueDate, notes, terms });
      fetchData();
      setShowModal(false);
      setSelectedOrder('');
      setDueDate('');
    } catch (error) {
      console.error('Failed to create invoice:', error);
    }
  };

  const recordPayment = async () => {
    if (!selectedInvoice || !paymentAmount || paymentAmount <= 0) {
      alert('Enter valid payment amount');
      return;
    }
    try {
      await api.post('/invoices/payment', {
        invoiceId: selectedInvoice._id,
        amount: parseFloat(paymentAmount),
        paymentMethod,
        reference: paymentRef
      });
      fetchData();
      setShowPaymentModal(false);
      setSelectedInvoice(null);
      setPaymentAmount('');
      setPaymentMethod('CASH');
      setPaymentRef('');
    } catch (error) {
      console.error('Failed to record payment:', error);
    }
  };

  const downloadPDF = async (id, number) => {
    try {
      const res = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${number}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('PDF download failed:', error);
    }
  };

  const openPaymentModal = (invoice) => {
    setSelectedInvoice(invoice);
    setPaymentAmount('');
    setShowPaymentModal(true);
  };

  if (loading) return <Layout><div className="text-center py-8">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Invoices & Receivables</h1>
          <p className="text-sm text-gray-500">Manage customer invoices and track payments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAging(!showAging)} size="sm">
            <TrendingUp size={16} className="mr-1" /> Aging Report
          </Button>
          <Button onClick={() => setShowModal(true)} size="sm"><Plus size={16} className="mr-1" /> Create Invoice</Button>
        </div>
      </div>

      {/* Aging Report */}
      {showAging && agingData && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3">Accounts Receivable Aging</h3>
            <div className="grid grid-cols-5 gap-2 text-center text-sm">
              <div className="p-2 bg-green-50 rounded"><div className="font-bold">Current</div><div>${agingData.current.toFixed(2)}</div></div>
              <div className="p-2 bg-yellow-50 rounded"><div className="font-bold">1-30 Days</div><div>${agingData.days1_30.toFixed(2)}</div></div>
              <div className="p-2 bg-orange-50 rounded"><div className="font-bold">31-60 Days</div><div>${agingData.days31_60.toFixed(2)}</div></div>
              <div className="p-2 bg-red-100 rounded"><div className="font-bold">61-90 Days</div><div>${agingData.days61_90.toFixed(2)}</div></div>
              <div className="p-2 bg-red-200 rounded"><div className="font-bold">90+ Days</div><div>${agingData.days90plus.toFixed(2)}</div></div>
            </div>
            <div className="mt-3 text-right font-semibold">Total Outstanding: ${agingData.totalOutstanding.toFixed(2)}</div>
          </CardContent>
        </Card>
      )}

      {/* Invoices Table */}
      <Card><CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr>
              <th className="p-3">Invoice #</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3">Due Date</th><th className="p-3">Total</th><th className="p-3">Paid</th><th className="p-3">Balance</th><th className="p-3">Status</th><th className="p-3">Actions</th>
            </tr></thead>
            <tbody>
              {invoices.map(inv => {
                const balance = inv.total - inv.amountPaid;
                return (
                  <tr key={inv._id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-mono text-xs">{inv.invoiceNumber}</td>
                    <td className="p-3">{inv.customerName}</td>
                    <td className="p-3">{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                    <td className="p-3">{new Date(inv.dueDate).toLocaleDateString()}</td>
                    <td className="p-3">${inv.total.toFixed(2)}</td>
                    <td className="p-3">${inv.amountPaid.toFixed(2)}</td>
                    <td className="p-3 font-semibold">${balance.toFixed(2)}</td>
                    <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs ${inv.status === 'PAID' ? 'bg-green-100 text-green-700' : inv.status === 'OVERDUE' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{inv.status}</span></td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button onClick={() => downloadPDF(inv._id, inv.invoiceNumber)} className="p-1 text-indigo-600"><Download size={16} /></button>
                        {balance > 0 && <button onClick={() => openPaymentModal(inv)} className="p-1 text-green-600"><DollarSign size={16} /></button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent></Card>

      {/* Create Invoice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-5">
            <h2 className="text-lg font-semibold mb-4">Create Invoice from Sales Order</h2>
            <select className="w-full p-2 border rounded mb-3" value={selectedOrder} onChange={e => setSelectedOrder(e.target.value)}>
              <option value="">Select Sales Order</option>
              {salesOrders.map(so => <option key={so._id} value={so._id}>{so.orderNumber} - {so.customerName} - ${so.total}</option>)}
            </select>
            <input type="date" className="w-full p-2 border rounded mb-3" value={dueDate} onChange={e => setDueDate(e.target.value)} placeholder="Due Date" />
            <textarea className="w-full p-2 border rounded mb-3" rows="2" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (optional)" />
            <input type="text" className="w-full p-2 border rounded mb-3" value={terms} onChange={e => setTerms(e.target.value)} placeholder="Payment Terms" />
            <div className="flex gap-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button onClick={createInvoice} className="flex-1">Create</Button></div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedInvoice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-5">
            <h2 className="text-lg font-semibold mb-4">Record Payment</h2>
            <p className="text-sm mb-2">Invoice: {selectedInvoice.invoiceNumber} | Balance: ${(selectedInvoice.total - selectedInvoice.amountPaid).toFixed(2)}</p>
            <input type="number" step="0.01" className="w-full p-2 border rounded mb-3" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} placeholder="Payment Amount" />
            <select className="w-full p-2 border rounded mb-3" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
              <option value="CASH">Cash</option><option value="BANK_TRANSFER">Bank Transfer</option><option value="CHECK">Check</option><option value="CREDIT_CARD">Credit Card</option>
            </select>
            <input type="text" className="w-full p-2 border rounded mb-3" value={paymentRef} onChange={e => setPaymentRef(e.target.value)} placeholder="Reference / Check #" />
            <div className="flex gap-2"><Button variant="outline" onClick={() => setShowPaymentModal(false)} className="flex-1">Cancel</Button><Button onClick={recordPayment} className="flex-1">Record Payment</Button></div>
          </div>
        </div>
      )}
    </Layout>
  );
}
