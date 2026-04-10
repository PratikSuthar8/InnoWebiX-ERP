import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Layout from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Building2, Globe, Save, Bell, Lock } from 'lucide-react';
import { showSuccess, showError } from '../config/toast';

export default function Settings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [company, setCompany] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    settings: {
      currency: 'INR',
      dateFormat: 'DD/MM/YYYY',
      timezone: 'Asia/Kolkata'
    }
  });

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    try {
      const response = await api.get('/company');
      setCompany(response.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/company', company);
      showSuccess('Settings saved successfully!');
    } catch (error) {
      showError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage your company settings</p>
        </div>

        <div className="space-y-5">
          {/* Company Section */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                <Building2 size="16" className="text-indigo-600" />
                <h2 className="text-sm font-medium text-gray-900 dark:text-white">Company Information</h2>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Company Name</label>
                  <Input 
                    value={company.name} 
                    onChange={(e) => setCompany({...company, name: e.target.value})} 
                    className="h-8 text-sm"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <Input 
                      type="email" 
                      value={company.email} 
                      onChange={(e) => setCompany({...company, email: e.target.value})} 
                      className="h-8 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                    <Input 
                      value={company.phone} 
                      onChange={(e) => setCompany({...company, phone: e.target.value})} 
                      className="h-8 text-sm"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                  <textarea 
                    value={company.address} 
                    onChange={(e) => setCompany({...company, address: e.target.value})} 
                    rows={2} 
                    className="w-full px-3 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-900 resize-none"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Regional Section */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                <Globe size="16" className="text-emerald-600" />
                <h2 className="text-sm font-medium text-gray-900 dark:text-white">Regional Settings</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Currency</label>
                  <select 
                    value={company.settings?.currency || 'INR'} 
                    onChange={(e) => setCompany({...company, settings: {...company.settings, currency: e.target.value}})} 
                    className="w-full px-2 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-900 h-8"
                  >
                    <option value="INR">₹ Indian Rupee</option>
                    <option value="USD">$ US Dollar</option>
                    <option value="EUR">€ Euro</option>
                    <option value="GBP">£ British Pound</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Date Format</label>
                  <select 
                    value={company.settings?.dateFormat || 'DD/MM/YYYY'} 
                    onChange={(e) => setCompany({...company, settings: {...company.settings, dateFormat: e.target.value}})} 
                    className="w-full px-2 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-900 h-8"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Timezone</label>
                  <select 
                    value={company.settings?.timezone || 'Asia/Kolkata'} 
                    onChange={(e) => setCompany({...company, settings: {...company.settings, timezone: e.target.value}})} 
                    className="w-full px-2 py-1.5 text-sm border rounded-lg bg-white dark:bg-gray-900 h-8"
                  >
                    <option value="Asia/Kolkata">IST (India)</option>
                    <option value="America/New_York">EST (US)</option>
                    <option value="Europe/London">GMT (UK)</option>
                    <option value="Asia/Dubai">GST (UAE)</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications Section */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                <Bell size="16" className="text-amber-600" />
                <h2 className="text-sm font-medium text-gray-900 dark:text-white">Notifications</h2>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Email Notifications</p>
                    <p className="text-xs text-gray-500">Receive email alerts for important events</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Security Section */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                <Lock size="16" className="text-purple-600" />
                <h2 className="text-sm font-medium text-gray-900 dark:text-white">Security</h2>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Two-Factor Authentication</p>
                    <p className="text-xs text-gray-500">Add an extra layer of security</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded-lg transition disabled:opacity-50 flex items-center gap-2"
            >
              <Save size="14" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
