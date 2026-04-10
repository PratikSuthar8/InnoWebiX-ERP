import React, { useState, useEffect } from 'react';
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
  Calendar,
  ChevronLeft,
  ChevronRight,
  Menu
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
  { icon: TrendingUp, label: 'Leads', path: '/leads' },
  { icon: Briefcase, label: 'Opportunities', path: '/opportunities' },
  { icon: Receipt, label: 'Invoices', path: '/invoices' },
  { icon: FileMinus, label: 'Credit Notes', path: '/credit-notes' },
  { icon: Cog, label: 'BOM', path: '/boms' },
  { icon: Cog, label: 'Work Orders', path: '/work-orders' },
  { icon: Users, label: 'Employees', path: '/employees' },
  { icon: Calendar, label: 'Leave', path: '/leave-requests' },
  { icon: Calculator, label: 'Accounting', path: '/accounting' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function Layout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-200 ease-out ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Logo */}
        <div className={`h-16 flex items-center ${isCollapsed ? 'justify-center' : 'px-5'} border-b border-gray-200 dark:border-gray-800`}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center flex-shrink-0">
              <Building2 className="text-white" size={18} />
            </div>
            {!isCollapsed && (
              <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                InnoWebiX
              </h1>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
                  ${isCollapsed ? 'justify-center' : ''}
                  ${isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }
                `}
                title={isCollapsed ? item.label : ''}
              >
                <Icon size={20} className="flex-shrink-0" />
                {!isCollapsed && <span className="text-sm">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-800 space-y-1">
          <button
            onClick={toggleTheme}
            className={`
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 dark:text-gray-400 
              hover:bg-gray-100 dark:hover:bg-gray-800 transition w-full
              ${isCollapsed ? 'justify-center' : ''}
            `}
            title={isCollapsed ? (theme === 'light' ? 'Dark Mode' : 'Light Mode') : ''}
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            {!isCollapsed && <span className="text-sm">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
          </button>
          <button
            onClick={handleLogout}
            className={`
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 
              dark:hover:bg-red-950 transition w-full
              ${isCollapsed ? 'justify-center' : ''}
            `}
            title={isCollapsed ? 'Logout' : ''}
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="text-sm">Logout</span>}
          </button>

          {/* Collapse Toggle Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            {!isCollapsed && <span className="text-xs">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {isMobileMenuOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
          <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-900 z-50 lg:hidden flex flex-col">
            <div className="h-16 flex items-center justify-between px-5 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center">
                  <Building2 className="text-white" size={18} />
                </div>
                <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  InnoWebiX
                </h1>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-500">
                ✕
              </button>
            </div>
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors
                      ${isActive
                        ? 'bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }
                    `}
                  >
                    <Icon size={20} />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-gray-200 dark:border-gray-800 space-y-1">
              <button
                onClick={toggleTheme}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition w-full"
              >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                <span className="text-sm">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition w-full"
              >
                <LogOut size={20} />
                <span className="text-sm">Logout</span>
              </button>
            </div>
          </aside>
        </>
      )}

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-20 p-3 rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 transition"
      >
        <Menu size={20} />
      </button>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
