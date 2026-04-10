import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import inventoryRoutes from './routes/inventoryRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import salesRoutes from './routes/salesRoutes.js';
import purchaseRoutes from './routes/purchaseRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import goodsReceiptRoutes from './routes/goodsReceiptRoutes.js';
import accountRoutes from './routes/accounting/accountRoutes.js';
import journalRoutes from './routes/accounting/journalRoutes.js';
import reportRoutes from './routes/accounting/reportRoutes.js';
import invoiceRoutes from './routes/invoicing/invoiceRoutes.js';
import creditNoteRoutes from './routes/creditNote/creditNoteRoutes.js';
import bomRoutes from './routes/manufacturing/bomRoutes.js';
import workOrderRoutes from './routes/manufacturing/workOrderRoutes.js';
import leadRoutes from './routes/crm/leadRoutes.js';
import opportunityRoutes from './routes/crm/opportunityRoutes.js';
import employeeRoutes from './routes/hr/employeeRoutes.js';
import leaveTypeRoutes from './routes/hr/leaveTypeRoutes.js';
import leaveRequestRoutes from './routes/hr/leaveRequestRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const envFile = `.env.${process.env.NODE_ENV || 'dev'}`;
dotenv.config({ path: envFile });

console.log(`🚀 Starting server in ${process.env.NODE_ENV || 'development'} mode`);

const app = express();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later.'
});

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
app.use(express.json());
app.use(limiter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/goods-receipts', goodsReceiptRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/journal-entries', journalRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/credit-notes', creditNoteRoutes);
app.use('/api/boms', bomRoutes);
app.use('/api/work-orders', workOrderRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/leave-types', leaveTypeRoutes);
app.use('/api/leave-requests', leaveRequestRoutes);

app.get('/api', (req, res) => {
  res.json({ message: 'InnoWebiX ERP API v1' });
});

app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });
