import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Suppliers from './pages/Suppliers';
import Purchases from './pages/Purchases';
import DeliveryNotes from './pages/DeliveryNotes';
import GoodsReceipts from './pages/GoodsReceipts';
import Accounting from './pages/Accounting';
import Invoices from './pages/Invoicing/Invoices';
import CreditNotes from './pages/CreditNotes/CreditNotes';
import BOM from './pages/Manufacturing/BOM';
import WorkOrders from './pages/Manufacturing/WorkOrders';
import Leads from './pages/CRM/Leads';
import Opportunities from './pages/CRM/Opportunities';
import Employees from './pages/HR/Employees';
import LeaveTypes from './pages/HR/LeaveTypes';
import LeaveRequests from './pages/HR/LeaveRequests';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/purchases" element={<Purchases />} />
            <Route path="/deliveries" element={<DeliveryNotes />} />
            <Route path="/goods-receipts" element={<GoodsReceipts />} />
            <Route path="/accounting" element={<Accounting />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/credit-notes" element={<CreditNotes />} />
            <Route path="/boms" element={<BOM />} />
            <Route path="/work-orders" element={<WorkOrders />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/opportunities" element={<Opportunities />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/leave-types" element={<LeaveTypes />} />
            <Route path="/leave-requests" element={<LeaveRequests />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
