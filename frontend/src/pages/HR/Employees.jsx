import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Layout from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { Plus, Edit, Trash2, Eye, X, Search } from 'lucide-react';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    position: '',
    hireDate: '',
    salary: 0,
    status: 'Active',
    userId: ''
  });

  useEffect(() => {
    fetchEmployees();
    fetchUsers();
  }, [filterDept]);

  const fetchEmployees = async () => {
    try {
      let url = '/employees';
      if (filterDept) url += `?department=${filterDept}`;
      const res = await api.get(url);
      setEmployees(res.data.data);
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
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || '',
        department: formData.department || '',
        position: formData.position || '',
        hireDate: formData.hireDate ? new Date(formData.hireDate).toISOString() : new Date().toISOString(),
        salary: parseFloat(formData.salary) || 0,
        status: formData.status,
        userId: formData.userId || null
      };
      
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee._id}`, payload);
      } else {
        await api.post('/employees', payload);
      }
      await fetchEmployees();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to save employee');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingEmployee(null);
    const today = new Date().toISOString().split('T')[0];
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: '',
      position: '',
      hireDate: today,
      salary: 0,
      status: 'Active',
      userId: ''
    });
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setFormData({
      name: emp.name,
      email: emp.email,
      phone: emp.phone || '',
      department: emp.department || '',
      position: emp.position || '',
      hireDate: emp.hireDate ? new Date(emp.hireDate).toISOString().split('T')[0] : '',
      salary: emp.salary || 0,
      status: emp.status,
      userId: emp.userId || ''
    });
    setShowModal(true);
  };

  const viewEmployee = async (id) => {
    try {
      const res = await api.get(`/employees/${id}`);
      setSelectedEmployee(res.data.data);
      setShowViewModal(true);
    } catch (err) { alert('Could not load employee details'); }
  };

  const deleteEmployee = async (id) => {
    if (confirm('Delete this employee?')) {
      await api.delete(`/employees/${id}`);
      fetchEmployees();
    }
  };

  const departments = [...new Set(employees.map(e => e.department).filter(Boolean))];

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (emp.department && emp.department.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) return <Layout><div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-b-2 border-indigo-600 rounded-full"></div></div></Layout>;

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <div><h1 className="text-2xl font-bold">Employees</h1><p className="text-sm text-gray-500">Manage employee records</p></div>
        <Button onClick={openCreateModal} size="sm"><Plus size={16} className="mr-1" /> Add Employee</Button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="px-3 py-2 border rounded-lg text-sm dark:bg-gray-800">
          <option value="">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <div className="relative flex-1 max-w-xs"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} /><input type="text" placeholder="Search employees..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm dark:bg-gray-800" /></div>
      </div>

      <Card><CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-gray-50 dark:bg-gray-800 border-b"><tr><th className="text-left px-4 py-3 text-xs font-medium uppercase">Employee ID</th><th className="text-left px-4 py-3 text-xs font-medium uppercase">Name</th><th className="text-left px-4 py-3 text-xs font-medium uppercase">Email</th><th className="text-left px-4 py-3 text-xs font-medium uppercase">Department</th><th className="text-left px-4 py-3 text-xs font-medium uppercase">Position</th><th className="text-left px-4 py-3 text-xs font-medium uppercase">Status</th><th className="text-left px-4 py-3 text-xs font-medium uppercase">Actions</th></tr></thead><tbody>
        {filteredEmployees.length === 0 ? <tr><td colSpan="7" className="text-center py-8">No employees found</td></tr> : filteredEmployees.map(emp => (
          <tr key={emp._id} className="border-b hover:bg-gray-50"><td className="px-4 py-3 font-mono text-xs">{emp.employeeId}</td><td className="px-4 py-3 font-medium">{emp.name}</td><td className="px-4 py-3">{emp.email}</td><td className="px-4 py-3">{emp.department || '-'}</td><td className="px-4 py-3">{emp.position || '-'}</td><td className="px-4 py-3"><span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${emp.status === 'Active' ? 'bg-green-100 text-green-800' : emp.status === 'On Leave' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>{emp.status}</span></td><td className="px-4 py-3"><div className="flex gap-2"><button onClick={() => viewEmployee(emp._id)} className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50"><Eye size={16} /></button><button onClick={() => openEditModal(emp)} className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"><Edit size={16} /></button><button onClick={() => deleteEmployee(emp._id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></div></td></tr>
        ))}
      </tbody></table></div></CardContent></Card>

      {/* Create/Edit Modal */}
      {showModal && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-auto"><div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-xl font-semibold">{editingEmployee ? 'Edit Employee' : 'Add Employee'}</h2><button onClick={() => setShowModal(false)}><X size={20} /></button></div>
      <form onSubmit={handleSubmit} className="space-y-4"><div><label className="block text-sm font-medium mb-1">Name *</label><input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
      <div><label className="block text-sm font-medium mb-1">Email *</label><input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border rounded-lg" required /></div>
      <div><label className="block text-sm font-medium mb-1">Phone</label><input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Department</label><input type="text" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Position</label><input type="text" value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Hire Date</label><input type="date" value={formData.hireDate} onChange={e => setFormData({...formData, hireDate: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Salary</label><input type="number" step="0.01" value={formData.salary} onChange={e => setFormData({...formData, salary: e.target.value === '' ? 0 : parseFloat(e.target.value)})} className="w-full px-3 py-2 border rounded-lg" /></div>
      <div><label className="block text-sm font-medium mb-1">Status</label><select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="Active">Active</option><option value="On Leave">On Leave</option><option value="Inactive">Inactive</option></select></div>
      <div><label className="block text-sm font-medium mb-1">Link to User Account</label><select value={formData.userId} onChange={e => setFormData({...formData, userId: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="">None</option>{users.map(u => <option key={u._id} value={u._id}>{u.name || u.email}</option>)}</select></div>
      <div className="flex gap-3 pt-2"><Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button><Button type="submit" disabled={submitting} className="flex-1">{submitting ? 'Saving...' : 'Save Employee'}</Button></div></form></div></div>)}

      {/* View Modal */}
      {showViewModal && selectedEmployee && (<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"><div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6"><div className="flex justify-between items-center mb-4"><h2 className="text-xl font-semibold">Employee Details</h2><button onClick={() => setShowViewModal(false)}><X size={20} /></button></div>
      <div className="space-y-2"><p><strong>Employee ID:</strong> {selectedEmployee.employeeId}</p><p><strong>Name:</strong> {selectedEmployee.name}</p><p><strong>Email:</strong> {selectedEmployee.email}</p><p><strong>Phone:</strong> {selectedEmployee.phone || '-'}</p><p><strong>Department:</strong> {selectedEmployee.department || '-'}</p><p><strong>Position:</strong> {selectedEmployee.position || '-'}</p><p><strong>Hire Date:</strong> {selectedEmployee.hireDate ? new Date(selectedEmployee.hireDate).toLocaleDateString() : '-'}</p><p><strong>Salary:</strong> ${selectedEmployee.salary?.toLocaleString()}</p><p><strong>Status:</strong> {selectedEmployee.status}</p></div></div></div>)}
    </Layout>
  );
}
