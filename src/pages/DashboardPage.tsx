import {
  TrendingUp,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  UtensilsCrossed,
  Users,
  Star,
  Euro,
  Loader2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts';
import { useDashboardStats, useRestaurantOrders } from '@/hooks/useDashboard';
import { useRestaurant } from '@/hooks/useDashboard';
import { ORDER_STATUS_LABELS } from '@/constants';

const PIE_COLORS = ['#f97316', '#3b82f6', '#6366f1', '#10b981', '#ef4444'];

export function DashboardPage() {
  const { data: restaurant } = useRestaurant();
  const restaurantId = restaurant?.id;
  const { data: stats, isLoading } = useDashboardStats(restaurantId);
  const { data: orders } = useRestaurantOrders(restaurantId);

  if (isLoading || !stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      </div>
    );
  }

  // Revenue over last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const revenueData = last7Days.map((day) => {
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const dayOrders = (orders ?? []).filter((o) => {
      const od = new Date(o.orderDate);
      return od >= day && od < next;
    });
    const revenue = dayOrders
      .filter((o) => o.orderStatus === 'LIVREE')
      .reduce((s, o) => s + (o.grandTotal ?? 0), 0);
    return {
      name: day.toLocaleDateString('fr-FR', { weekday: 'short' }),
      revenue: Math.round(revenue),
      orders: dayOrders.length,
    };
  });

  const statusData = [
    { name: ORDER_STATUS_LABELS.EN_ATTENTE, value: stats.pendingOrders },
    {
      name: ORDER_STATUS_LABELS.LIVREE,
      value: stats.completedOrders,
    },
    { name: ORDER_STATUS_LABELS.ANNULEE, value: stats.cancelledOrders },
  ].filter((d) => d.value > 0);

  const cards = [
    {
      label: "Chiffre d'affaires",
      value: `${stats.totalRevenue.toLocaleString('fr-FR')} FCFA`,
      icon: Euro,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Commandes totales',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: "Commandes du jour",
      value: stats.todayOrders ?? 0,
      icon: TrendingUp,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'En attente',
      value: stats.pendingOrders,
      icon: Clock,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Terminées',
      value: stats.completedOrders,
      icon: CheckCircle2,
      color: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Annulées',
      value: stats.cancelledOrders,
      icon: XCircle,
      color: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Plats disponibles',
      value: stats.availableFoods,
      icon: UtensilsCrossed,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Clients',
      value: stats.totalCustomers,
      icon: Users,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Note moyenne',
      value: stats.averageRating > 0 ? `${stats.averageRating.toFixed(1)} / 5` : '—',
      icon: Star,
      color: 'bg-yellow-50 text-yellow-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Tableau de bord</h1>
        <p className="mt-1 text-sm text-slate-500">
          Vue d'ensemble de {restaurant?.title ?? 'votre restaurant'}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-800">
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}
              >
                <card.icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-800">
            Revenus (7 derniers jours)
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#64748b' }}
              />
              <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#f97316"
                strokeWidth={2}
                fill="url(#revGradient)"
                name="Revenu (FCFA)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order status pie */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-800">
            Répartition des commandes
          </h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
              Aucune donnée disponible
            </div>
          )}
        </div>
      </div>

      {/* Orders bar chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">
          Volume de commandes (7 derniers jours)
        </h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                fontSize: '13px',
              }}
            />
            <Bar
              dataKey="orders"
              fill="#3b82f6"
              radius={[6, 6, 0, 0]}
              name="Commandes"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
