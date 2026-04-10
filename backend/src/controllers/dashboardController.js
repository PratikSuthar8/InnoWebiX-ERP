import Item from '../models/Item.js';
import SalesOrder from '../models/SalesOrder.js';
import PurchaseOrder from '../models/PurchaseOrder.js';

export const getDashboardStats = async (req, res, next) => {
  try {
    const tenantId = req.tenantId;
    
    // Get inventory stats
    const items = await Item.find({ tenantId });
    const totalItems = items.length;
    const totalStock = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    
    // Get sales stats
    const sales = await SalesOrder.find({ tenantId });
    const totalSales = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
    const totalSalesCount = sales.length;
    
    // Get purchase stats
    const purchases = await PurchaseOrder.find({ tenantId });
    const totalPurchases = purchases.reduce((sum, purchase) => sum + (purchase.total || 0), 0);
    const totalPurchasesCount = purchases.length;
    
    // Recent sales (last 5)
    const recentSales = await SalesOrder.find({ tenantId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber customerName total createdAt');
    
    console.log('Dashboard stats:', { totalItems, totalStock, totalSales, totalPurchases });
    
    res.json({
      success: true,
      data: {
        totalItems,
        totalStock,
        totalSales,
        totalSalesCount,
        totalPurchases,
        totalPurchasesCount,
        recentSales
      }
    });
  } catch (error) {
    next(error);
  }
};
