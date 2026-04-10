import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Layout from '../components/Layout';
import { Package, TrendingUp, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalItems: 0,
    totalStock: 0,
    totalSales: 0,
    totalPurchases: 0,
    recentSales: []
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  const cards = [
    { title: 'Total Items', value: stats.totalItems, icon: Package, color: 'from-indigo-500 to-purple-500' },
    { title: 'Current Stock', value: stats.totalStock, icon: Package, color: 'from-emerald-500 to-teal-500' },
    { title: 'Total Sales', value: `$${stats.totalSales.toFixed(2)}`, icon: TrendingUp, color: 'from-rose-500 to-pink-500' },
    { title: 'Total Purchases', value: `$${stats.totalPurchases.toFixed(2)}`, icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Welcome back, {user?.name || 'Admin'}!</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm"
              >
                <div className={`p-2 rounded-lg bg-gradient-to-br ${card.color} bg-opacity-10 w-fit mb-3`}>
                  <Icon size={18} className="text-white" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Sales</CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentSales.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No sales yet</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentSales.map((sale) => (
                    <div key={sale._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{sale.customerName}</p>
                        <p className="text-xs text-gray-500">{sale.orderNumber}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">${sale.total?.toFixed(2)}</p>
                        <p className="text-xs text-gray-500">{new Date(sale.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/inventory'}>
                + Add New Product
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/sales'}>
                + Create Sales Order
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => window.location.href = '/suppliers'}>
                + Add Supplier
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
