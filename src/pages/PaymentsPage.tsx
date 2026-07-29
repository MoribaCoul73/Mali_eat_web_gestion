import { useMemo, useState } from 'react';
import {
  CreditCard,
  Search,
  Euro,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { usePayments } from '@/hooks/usePayments';
import {
  PageHeader,
  LoadingState,
  ErrorState,
  EmptyState,
  Badge,
} from '@/components/ui';
import { PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS } from '@/constants';
import type { PaymentDTO } from '@/types';

export function PaymentsPage() {
  const { data: payments, isLoading, isError } = usePayments();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = useMemo(() => {
    let list = payments ?? [];
    if (statusFilter !== 'ALL') {
      list = list.filter((p) => p.status === statusFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          String(p.id).includes(q) ||
          String(p.orderId).includes(q) ||
          (p.transactionId ?? '').toLowerCase().includes(q)
      );
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [payments, search, statusFilter]);

  const stats = useMemo(() => {
    const list = payments ?? [];
    const total = list
      .filter((p) => p.status === 'PAYE')
      .reduce((s, p) => s + p.amount, 0);
    const refunded = list
      .filter((p) => p.status === 'REMBOURSE')
      .reduce((s, p) => s + p.amount, 0);
    const pending = list.filter((p) => p.status === 'EN_ATTENTE').length;
    const failed = list.filter((p) => p.status === 'ECHEC').length;
    return { total, refunded, pending, failed, count: list.length };
  }, [payments]);

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState />;

  const statusOptions = [
    { value: 'ALL', label: 'Tous' },
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'PAYE', label: 'Payé' },
    { value: 'REMBOURSE', label: 'Remboursé' },
    { value: 'ECHEC', label: 'Échec' },
  ];

  return (
    <div>
      <PageHeader
        title="Paiements"
        subtitle="Historique des transactions"
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Revenus encaissés"
          value={`${stats.total.toFixed(2)} FCFA`}
          icon={<Euro className="h-5 w-5" />}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Remboursé"
          value={`${stats.refunded.toFixed(2)} FCFA`}
          icon={<RefreshCw className="h-5 w-5" />}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          label="En attente"
          value={stats.pending}
          icon={<Clock className="h-5 w-5" />}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          label="Échecs"
          value={stats.failed}
          icon={<XCircle className="h-5 w-5" />}
          color="bg-rose-50 text-rose-600"
        />
      </div>

      {!payments || payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-12 w-12" />}
          title="Aucun paiement"
          message="L'historique des transactions apparaîtra ici."
        />
      ) : (
        <>
          {/* Filters */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher (ID, transaction...)"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setStatusFilter(opt.value)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    statusFilter === opt.value
                      ? 'bg-orange-500 text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Transaction
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Commande
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Montant
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Statut
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((payment) => (
                    <tr key={payment.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {payment.transactionId ? (
                          <span className="font-mono text-xs">
                            {payment.transactionId}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-700">
                        #{payment.orderId}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {new Date(payment.createdAt).toLocaleDateString(
                          'fr-FR',
                          {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        {payment.amount.toFixed(2)} FCFA
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={
                            PAYMENT_STATUS_COLORS[payment.status] ??
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }
                        >
                          {payment.status === 'PAYE' && (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {PAYMENT_STATUS_LABELS[payment.status] ??
                            payment.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-xl font-bold text-slate-800">{value}</p>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
