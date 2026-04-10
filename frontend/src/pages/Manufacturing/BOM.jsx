import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Edit, Trash2, Eye, X } from 'lucide-react';

export default function BOM() {
  const [boms, setBoms] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedBOM, setSelectedBOM] = useState(null);
  const [editingBOM, setEditingBOM] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    productId: '',
    components: [],
    quantity: 1,
    version: '1.0',
    notes: ''
  });
  const [selectedComponents, setSelectedComponents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [allItems, setAllItems] = useState([]);

  useEffect(() => {
    fetchBOMs();
    fetchProducts();
    fetchAllItems();
  }, []);

  const fetchBOMs = async () => {
    try {
      const res = await api.get('/boms');
      setBoms(res.data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/inventory');
      setProducts(res.data.data);
    } catch (err) { console.error(err); }
  };

  const fetchAllItems = async () => {
    try {
      const res = await api.get('/inventory');
      setAllItems(res.data.data);
    } catch (err) { console.error(err); }
  };

  const addComponent = () => {
    setSelectedComponents([...selectedComponents, {
      itemId: '',
      quantity: 1,
      unitOfMeasure: 'EA',
      scrapPercentage: 0,
      notes: ''
    }]);
  };

  const updateComponent = (idx, field, value) => {
    const newComponents = [...selectedComponents];
    if (field === 'quantity' || field === 'scrapPercentage') {
      newComponents[idx][field] = parseFloat(value) || 0;
    } else {
      newComponents[idx][field] = value;
    }
    setSelectedComponents(newComponents);
  };

  const removeComponent = (idx) => {
    setSelectedComponents(selectedComponents.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) { alert('Enter BOM name'); return; }
    if (!formData.productId) { alert('Select a product'); return; }
    if (selectedComponents.length === 0) { alert('Add at least one component'); return; }
    
    const validComponents = selectedComponents.filter(c => c.itemId);
    if (validComponents.length === 0) { alert('Please select components'); return; }
    
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        productId: formData.productId,
        components: validComponents.map(c => ({
          itemId: c.itemId,
          quantity: c.quantity || 1,
          unitOfMeasure: c.unitOfMeasure || 'EA',
          scrapPercentage: c.scrapPercentage || 0,
          notes: c.notes || ''
        })),
        quantity: formData.quantity || 1,
        version: formData.version || '1.0',
        notes: formData.notes || ''
      };
      
      if (editingBOM) {
        await api.put(`/boms/${editingBOM._id}`, payload);
      } else {
        await api.post('/boms', payload);
      }
      await fetchBOMs();
      setShowModal(false);
      resetForm();
    } catch (err) { 
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save BOM'); 
    } finally { setSubmitting(false); }
  };

  const resetForm = () => {
    setEditingBOM(null);
    setFormData({ name: '', productId: '', components: [], quantity: 1, version: '1.0', notes: '' });
    setSelectedComponents([]);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (bom) => {
    setEditingBOM(bom);
    setFormData({
      name: bom.name,
      productId: bom.productId?._id,
      components: bom.components,
      quantity: bom.quantity || 1,
      version: bom.version || '1.0',
      notes: bom.notes || ''
    });
    setSelectedComponents(bom.components.map(c => ({
      itemId: c.itemId?._id,
      quantity: c.quantity || 1,
      unitOfMeasure: c.unitOfMeasure || 'EA',
      scrapPercentage: c.scrapPercentage || 0,
      notes: c.notes || ''
    })));
    setShowModal(true);
  };

  const viewBOM = async (id) => {
    try {
      const res = await api.get(`/boms/${id}`);
      setSelectedBOM(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load BOM details'); }
  };

  const deleteBOM = async (id) => {
    if (confirm('Delete this BOM?')) {
      await api.delete(`/boms/${id}`);
      fetchBOMs();
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bill of Materials</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Define product structures and components</p>
        </div>
        <Button onClick={openCreateModal} size="sm"><Plus size={16} className="mr-1" /> Create BOM</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Version</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Components</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {boms.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-gray-500">No BOMs found</td>
                  </tr>
                ) : (
                  boms.map((bom) => (
                    <tr key={bom._id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
                      <td className="px-4 py-3 text-gray-900 dark:text-white">{bom.name}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{bom.productId?.name} ({bom.productId?.sku})</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{bom.version}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{bom.components?.length || 0} components</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${bom.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                          {bom.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => viewBOM(bom._id)} className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950 transition" title="View">
                            <Eye size={16} />
                          </button>
                          <button onClick={() => openEditModal(bom)} className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition" title="Edit">
                            <Edit size={16} />
                          </button>
                          <button onClick={() => deleteBOM(bom._id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition" title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit BOM Modal - same as before */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{editingBOM ? 'Edit BOM' : 'Create BOM'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">BOM Name *</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product *</label>
                  <select value={formData.productId} onChange={e => setFormData({...formData, productId: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500" required>
                    <option value="">Select Product</option>
                    {products.map(p => <option key={p._id} value={p._id}>{p.name} ({p.sku})</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity Produced</label>
                  <input type="number" step="0.01" value={formData.quantity} onChange={e => setFormData({...formData, quantity: parseFloat(e.target.value) || 1})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Version</label>
                  <input type="text" value={formData.version} onChange={e => setFormData({...formData, version: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Components</label>
                <button type="button" onClick={addComponent} className="text-sm text-indigo-600 hover:text-indigo-700 mb-2 inline-flex items-center gap-1">+ Add Component</button>
                <div className="space-y-2 max-h-64 overflow-auto border border-gray-200 dark:border-gray-700 rounded-lg p-3">
                  {selectedComponents.length === 0 && <div className="text-center text-gray-500 py-4">No components added yet</div>}
                  {selectedComponents.map((comp, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <select value={comp.itemId} onChange={e => updateComponent(idx, 'itemId', e.target.value)} className="flex-1 px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-lg text-sm" required>
                        <option value="">Select Component</option>
                        {allItems.filter(i => i._id !== formData.productId).map(item => <option key={item._id} value={item._id}>{item.name} ({item.sku})</option>)}
                      </select>
                      <input type="number" step="0.01" placeholder="Qty" value={comp.quantity} onChange={e => updateComponent(idx, 'quantity', e.target.value)} className="w-24 px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-lg text-sm" />
                      <input type="number" step="0.1" placeholder="Scrap %" value={comp.scrapPercentage} onChange={e => updateComponent(idx, 'scrapPercentage', e.target.value)} className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-lg text-sm" />
                      <button type="button" onClick={() => removeComponent(idx)} className="text-red-600 hover:text-red-700 p-1">✕</button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
                <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={2} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg" />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button>
                <Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Saving...' : 'Save BOM'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View BOM Modal */}
      {showViewModal && selectedBOM && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-3xl w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">BOM Details</h2>
              <button onClick={() => setShowViewModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-2 mb-4">
              <p><strong className="text-gray-700 dark:text-gray-300">Name:</strong> <span className="text-gray-900 dark:text-white">{selectedBOM.name}</span></p>
              <p><strong className="text-gray-700 dark:text-gray-300">Product:</strong> <span className="text-gray-900 dark:text-white">{selectedBOM.productId?.name} ({selectedBOM.productId?.sku})</span></p>
              <p><strong className="text-gray-700 dark:text-gray-300">Version:</strong> <span className="text-gray-900 dark:text-white">{selectedBOM.version}</span></p>
              <p><strong className="text-gray-700 dark:text-gray-300">Quantity:</strong> <span className="text-gray-900 dark:text-white">{selectedBOM.quantity}</span></p>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Components</h3>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr><th className="px-3 py-2 text-left">Component</th><th className="px-3 py-2 text-left">Qty</th><th className="px-3 py-2 text-left">UoM</th><th className="px-3 py-2 text-left">Scrap %</th></tr>
              </thead>
              <tbody>
                {selectedBOM.components?.map((comp, idx) => (
                  <tr key={idx} className="border-t border-gray-200 dark:border-gray-800">
                    <td className="px-3 py-2">{comp.itemId?.name}</td>
                    <td className="px-3 py-2">{comp.quantity}</td>
                    <td className="px-3 py-2">{comp.unitOfMeasure}</td>
                    <td className="px-3 py-2">{comp.scrapPercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {selectedBOM.notes && <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"><strong>Notes:</strong> {selectedBOM.notes}</div>}
          </div>
        </div>
      )}
    </Layout>
  );
}
