import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  List,
  AlertTriangle,
  X,
  Beef
} from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation();

  const menuItems = [
    {
      path: '/dashboard',
      icon: LayoutDashboard,
      label: 'Tableau de bord',
    },
    {
      path: '/bovines',
      icon: List,
      label: 'Liste des bovins abattus',
    },
    {
      path: '/alertes',
      icon: AlertTriangle,
      label: 'Alertes',
    },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-screen w-72 bg-[#1e3a8a] dark:bg-slate-950 text-white shadow-xl
          transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-blue-700 dark:border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-600 dark:bg-blue-700 rounded-xl flex items-center justify-center">
                <Beef size={28} />
              </div>
              <div>
                <h1 className="text-xl font-bold">Gestion Bovine</h1>
                <p className="text-xs text-blue-200 dark:text-blue-200">Système de suivi</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden hover:text-blue-200"
            >
              <X size={22} />
            </button>
          </div>

          {/* Menu */}
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg
                    transition-all duration-200
                    ${isActive(item.path)
                      ? 'bg-blue-700 dark:bg-slate-800 text-white shadow-lg'
                      : 'text-blue-100 dark:text-gray-300 hover:bg-blue-800 dark:hover:bg-slate-800 hover:text-white'
                    }
                  `}
                >
                  <Icon size={22} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-blue-700 dark:border-slate-800">
            <div className="text-xs text-blue-200 dark:text-gray-400 text-center">
              © 2025 BovinTrack Pro
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
