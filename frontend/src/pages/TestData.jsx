import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export default function TestData() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { user } = useAuth();

  const createSampleData = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      // Create a sample product
      const product = await api.post('/inventory', {
        name: 'Laptop Pro',
        sku: 'LP-001',
        quantity: 50,
        costPrice: 800,
        sellingPrice: 1200,
        category: 'Electronics'
      });
      
      setMessage(`✅ Product created: ${product.data.data.name}`);
      
      // Create a supplier
      const supplier = await api.post('/suppliers', {
        name: 'Tech Distributors Inc',
        contactEmail: 'sales@techdist.com',
        phone: '+1 234 567 8900'
      });
      
      setMessage(prev => `${prev}\n✅ Supplier created: ${supplier.data.data.name}`);
      
    } catch (err) {
      setMessage(`❌ Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Create Sample Data</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Click the button below to create sample products and suppliers.
            </p>
            <Button onClick={createSampleData} disabled={loading} className="w-full">
              {loading ? 'Creating...' : 'Create Sample Data'}
            </Button>
            {message && (
              <pre className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm whitespace-pre-wrap">
                {message}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
