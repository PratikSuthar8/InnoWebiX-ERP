import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Truck, 
  Users, 
  Settings, 
  LogOut, 
  Building2, 
  FileText, 
  ClipboardList, 
  Calculator, 
  Receipt, 
  FileMinus,
  Cog,
  Briefcase,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Package, label: 'Inventory', path: '/inventory' },
  { icon: ShoppingCart, label: 'Sales Orders', path: '/sales' },
  { icon: Truck, label: 'Purchase Orders', path: '/purchases' },
  { icon: FileText, label: 'Delivery Notes', path: '/deliveries' },
  { icon: ClipboardList, label: 'Goods Receipts', path: '/goods-receipts' },
  { icon: Users, label: 'Suppliers', path: '/suppliers' },
  { icon: Users, label: 'Leads', path: '/leads' },
  { icon: TrendingUp, label: 'Opportunities', path: '/opportunities' },
  { icon: Receipt, label: 'Invoices', path: '/invoices' },
  { icon: FileMinus, label: 'Credit Notes', path: '/credit-notes' },
  { icon: Briefcase, label: 'BOM', path: '/boms' },
  { icon: Cog, label: 'Work Orders', path: '/work-orders' },
  { icon: Users, label: 'Employees', path: '/employees' },
  { icon: Calendar, label: 'Leave Types', path: '/leave-types' },
  { icon: FileText, label: 'Leave Requests', path: '/leave-requests' },
  { icon: Calculator, label: 'Accounting', path: '/accounting' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

const Layout = ({ children }) => {
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <aside className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col z-10">
        <div className="p-5 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center">
              <Building2 className="text-white" size={18} />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              InnoWebiX
            </h1>
          </div>
          <p className="text-xs text-gray-500 mt-1">ERP System</p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-gray-200 dark:border-gray-800 space-y-1">
          <button
            onClick={toggleTheme}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition w-full text-sm"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition w-full text-sm"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-64 overflow-auto">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
