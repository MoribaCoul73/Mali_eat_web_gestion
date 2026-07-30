import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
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
  BellOff,
  CheckCheck,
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
import { useNotifications } from '@/hooks/useNotifications';

function timeAgo(iso: string): string {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "à l'instant";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  return `il y a ${days} j`;
}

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
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const { data: restaurant } = useRestaurant();
  const { pendingCount, connected } = useRealtimeOrders(restaurant?.id);
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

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

            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                title={
                  connected
                    ? 'Notifications (temps réel actif)'
                    : 'Notifications (connexion en cours...)'
                }
              >
                <Bell className="h-5 w-5" />
                <span
                  className={`absolute right-2 top-2 h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-slate-300'}`}
                />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[11px] font-semibold text-white ring-2 ring-white">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-96">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <p className="text-sm font-semibold text-slate-800">
                      Notifications
                    </p>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Tout marquer lu
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                        <BellOff className="h-8 w-8 text-slate-300" />
                        <p className="text-sm text-slate-500">
                          Aucune notification
                        </p>
                      </div>
                    ) : (
                      notifications.slice(0, 8).map((notif) => (
                        <button
                          key={notif.id}
                          onClick={() => markAsRead(notif.id)}
                          className={`flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-slate-50 ${
                            notif.read ? '' : 'bg-orange-50/50'
                          }`}
                        >
                          <div
                            className={`mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                              notif.read
                                ? 'bg-slate-100 text-slate-400'
                                : 'bg-orange-100 text-orange-600'
                            }`}
                          >
                            <Bell className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-slate-800">
                              {notif.title}
                              {!notif.read && (
                                <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-orange-500 align-middle" />
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {notif.body}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {timeAgo(notif.createdAt)}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  <NavLink
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="block border-t border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-orange-600 hover:bg-orange-50"
                  >
                    Voir toutes les notifications
                  </NavLink>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
