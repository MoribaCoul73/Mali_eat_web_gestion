import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Tags,
  ClipboardList,
  Truck,
  Star,
  Percent,
  CreditCard,
  Bell,
  Store,
  Settings,
  LogOut,
  Menu,
  X,
  ChefHat,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRestaurant } from '@/hooks/useDashboard';
import { useRealtimeOrders } from '@/hooks/useRealtimeOrders';

const navItems = [
  { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/foods', label: 'Plats', icon: UtensilsCrossed },
  { to: '/categories', label: 'Catégories', icon: Tags },
  { to: '/orders', label: 'Commandes', icon: ClipboardList },
  { to: '/deliveries', label: 'Livraisons', icon: Truck },
  { to: '/reviews', label: 'Avis clients', icon: Star },
  { to: '/promotions', label: 'Promotions', icon: Percent },
  { to: '/payments', label: 'Paiements', icon: CreditCard },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/restaurant', label: 'Mon restaurant', icon: Store },
  { to: '/profile', label: 'Profil', icon: Settings },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: restaurant } = useRestaurant();
  const { pendingCount } = useRealtimeOrders(restaurant?.id);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const fullName = user ? `${user.prenom} ${user.nom}` : 'Restaurant';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-white border-r border-slate-200 transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500">
              <ChefHat className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800">MaliEats</span>
          </div>
          <button
            className="lg:hidden text-slate-500"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {item.label}
              {item.to === '/orders' && pendingCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-xs font-semibold text-white">
                  {pendingCount > 99 ? '99+' : pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="mb-2 px-3 py-2">
            <p className="truncate text-sm font-medium text-slate-800">
              {fullName}
            </p>
            <p className="truncate text-xs text-slate-500">
              {user?.email ?? ''}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-5 w-5" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8">
          <button
            className="lg:hidden text-slate-600"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="hidden lg:block">
            <p className="text-sm font-medium text-slate-600">
              Bienvenue, {user?.prenom ?? 'Restaurant'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <span className={`h-2 w-2 rounded-full ${restaurant?.available ? 'bg-emerald-500' : 'bg-red-400'}`} />
              {restaurant?.available ? 'En ligne' : 'Hors ligne'}
            </span>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
