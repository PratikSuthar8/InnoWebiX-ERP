import Item from "../../models/Item.js";
import PurchaseOrder from "../../models/PurchaseOrder.js";
import SalesOrder from "../../models/SalesOrder.js";

export const getDashboardStats = async (tenantId) => {
  // Basic stats
  const totalItems = await Item.countDocuments({ tenantId });
  const items = await Item.find({ tenantId });
  const totalStock = items.reduce((sum, item) => sum + item.quantity, 0);
  
  // Purchases total
  const purchases = await PurchaseOrder.find({ tenantId });
  const totalPurchases = purchases.reduce((sum, p) => sum + (p.total || 0), 0);
  
  // Sales total
  const sales = await SalesOrder.find({ tenantId });
  const totalSales = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
  
  // Recent sales (last 5)
  const recentSales = await SalesOrder.find({ tenantId })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('orderNumber customerName total createdAt');
  
  // Monthly Sales (last 6 months)
  const monthlySalesMap = {};
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  
  sales.forEach((sale) => {
    const saleDate = new Date(sale.createdAt);
    if (saleDate >= sixMonthsAgo) {
      const month = saleDate.toLocaleString("default", { month: "short" });
      monthlySalesMap[month] = (monthlySalesMap[month] || 0) + sale.total;
    }
  });
  
  const monthlySales = Object.keys(monthlySalesMap).map((month) => ({
    month,
    value: monthlySalesMap[month],
  }));
  
  // Monthly Purchases (last 6 months)
  const monthlyPurchaseMap = {};
  purchases.forEach((purchase) => {
    const purchaseDate = new Date(purchase.createdAt);
    if (purchaseDate >= sixMonthsAgo) {
      const month = purchaseDate.toLocaleString("default", { month: "short" });
      monthlyPurchaseMap[month] = (monthlyPurchaseMap[month] || 0) + purchase.total;
    }
  });
  
  const monthlyPurchases = Object.keys(monthlyPurchaseMap).map((month) => ({
    month,
    value: monthlyPurchaseMap[month],
  }));
  
  return {
    totalItems,
    totalStock,
    totalPurchases,
    totalSales,
    recentSales,
    monthlySales,
    monthlyPurchases,
  };
};
