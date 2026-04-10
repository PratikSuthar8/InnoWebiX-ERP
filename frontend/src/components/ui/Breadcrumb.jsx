import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '../../lib/utils';

const breadcrumbNameMap = {
  '/': 'Dashboard',
  '/inventory': 'Inventory',
  '/sales': 'Sales Orders',
  '/purchases': 'Purchase Orders',
  '/deliveries': 'Delivery Notes',
  '/goods-receipts': 'Goods Receipts',
  '/suppliers': 'Suppliers',
  '/leads': 'Leads',
  '/opportunities': 'Opportunities',
  '/invoices': 'Invoices',
  '/credit-notes': 'Credit Notes',
  '/boms': 'Bill of Materials',
  '/work-orders': 'Work Orders',
  '/employees': 'Employees',
  '/leave-types': 'Leave Types',
  '/leave-requests': 'Leave Requests',
  '/accounting': 'Accounting',
  '/settings': 'Settings',
};

export const Breadcrumb = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);
  
  // Don't show breadcrumb on dashboard
  if (location.pathname === '/') return null;
  
  return (
    <nav className="flex items-center space-x-2 text-sm mb-6">
      <Link to="/" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition">
        <Home size={14} />
      </Link>
      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const name = breadcrumbNameMap[to] || value.charAt(0).toUpperCase() + value.slice(1);
        
        return (
          <React.Fragment key={to}>
            <ChevronRight size={12} className="text-gray-400" />
            {isLast ? (
              <span className="text-gray-900 dark:text-gray-100 font-medium">{name}</span>
            ) : (
              <Link to={to} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition">
                {name}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
