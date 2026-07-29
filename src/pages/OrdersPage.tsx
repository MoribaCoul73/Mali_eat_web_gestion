import { useMemo, useState } from 'react';
import {
  Search,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useRestaurant } from '@/hooks/useDashboard';
import { useOrders, useUpdateOrderStatus } from '@/hooks/useOrders';
import {
  PageHeader,
  LoadingState,
  ErrorState,
  EmptyState,
  Badge,
} from '@/components/ui';
import { OrderDetailModal } from '@/components/OrderDetailModal';
import {
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
  DEFAULT_PAGE_SIZE,
} from '@/constants';
import type { OrderDTO } from '@/types';

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Toutes' },
  { value: ORDER_STATUS.EN_ATTENTE, label: ORDER_STATUS_LABELS.EN_ATTENTE },
  {
    value: ORDER_STATUS.EN_PREPARATION,
    label: ORDER_STATUS_LABELS.EN_PREPARATION,
  },
  {
    value: ORDER_STATUS.EN_LIVRAISON,
    label: ORDER_STATUS_LABELS.EN_LIVRAISON,
  },
  { value: ORDER_STATUS.LIVREE, label: ORDER_STATUS_LABELS.LIVREE },
  { value: ORDER_STATUS.ANNULEE, label: ORDER_STATUS_LABELS.ANNULEE },
];

export function OrdersPage() {
  const { data: restaurant } = useRestaurant();
  const restaurantId = restaurant?.id;
  const { data: orders, isLoading, isError, refetch } = useOrders(restaurantId);
  const statusMutation = useUpdateOrderStatus();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(0);
  const [detailOrder, setDetailOrder] = useState<OrderDTO | null>(null);

  const filtered = useMemo(() => {
    let list = orders ?? [];
    if (statusFilter !== 'ALL') {
      list = list.filter((o) => o.orderStatus === statusFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          String(o.id).includes(q) ||
          (o.restaurantName ?? '').toLowerCase().includes(q) ||
          (o.deliveryAddressName ?? '').toLowerCase().includes(q)
      );
    }
    return [...list].sort(
      (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
    );
  }, [orders, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / DEFAULT_PAGE_SIZE);
  const paginated = filtered.slice(
    page * DEFAULT_PAGE_SIZE,
    (page + 1) * DEFAULT_PAGE_SIZE
  );

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await statusMutation.mutateAsync({ id, status });
      toast.success('Statut mis à jour');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  return (
    <div>
      <PageHeader
        title="Commandes"
        subtitle="Gérez et suivez les commandes de votre restaurant"
      />

      {/* Status filter tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => {
              setStatusFilter(opt.value);
              setPage(0);
            }}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              statusFilter === opt.value
                ? 'bg-orange-500 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState label="Chargement des commandes..." />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-12 w-12" />}
          title="Aucune commande"
          message={
            search || statusFilter !== 'ALL'
              ? 'Aucune commande ne correspond à vos filtres.'
              : 'Les commandes apparaîtront ici dès qu\'un client passera commande.'
          }
        />
      ) : (
        <>
          {/* Search */}
          <div className="mb-4 flex items-center justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder="Rechercher (ID, client...)"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <p className="ml-4 hidden text-sm text-slate-500 sm:block">
              {filtered.length} commande{filtered.length > 1 ? 's' : ''}
            </p>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      N°
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Client
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Montant
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Paiement
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Statut
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        #{order.id}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {new Date(order.orderDate).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {order.deliveryAddressName ?? `User #${order.userId}`}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        {order.grandTotal.toFixed(2)} FCFA
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={
                            PAYMENT_STATUS_COLORS[order.paymentStatus] ??
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }
                        >
                          {PAYMENT_STATUS_LABELS[order.paymentStatus] ??
                            order.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          disabled={statusMutation.isPending}
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium outline-none ${
                            ORDER_STATUS_COLORS[order.orderStatus] ??
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {Object.values(ORDER_STATUS).map((s) => (
                            <option key={s} value={s}>
                              {ORDER_STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">
                          <button
                            onClick={() => setDetailOrder(order)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {page + 1} sur {totalPages}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Précédent
                </button>
                <button
                  onClick={() =>
                    setPage(Math.min(totalPages - 1, page + 1))
                  }
                  disabled={page >= totalPages - 1}
                  className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Suivant
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {detailOrder && (
        <OrderDetailModal
          order={detailOrder}
          onClose={() => setDetailOrder(null)}
          onStatusChange={handleStatusChange}
          updating={statusMutation.isPending}
        />
      )}
    </div>
  );
}
