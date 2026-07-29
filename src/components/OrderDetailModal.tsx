import { X, MapPin, CreditCard, User, Clock, Truck } from 'lucide-react';
import {
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
} from '@/constants';
import type { OrderDTO } from '@/types';

interface OrderDetailModalProps {
  order: OrderDTO;
  onClose: () => void;
  onStatusChange: (id: number, status: string) => void;
  updating: boolean;
}

export function OrderDetailModal({
  order,
  onClose,
  onStatusChange,
  updating,
}: OrderDetailModalProps) {
  const items = order.orderItems?.length
    ? order.orderItems
    : order.orderedDishes ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">
              Commande #{order.id}
            </h2>
            <p className="text-sm text-slate-500">
              {new Date(order.orderDate).toLocaleString('fr-FR')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          {/* Status badges */}
          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${
                ORDER_STATUS_COLORS[order.orderStatus] ??
                'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {ORDER_STATUS_LABELS[order.orderStatus] ?? order.orderStatus}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${
                PAYMENT_STATUS_COLORS[order.paymentStatus] ??
                'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {PAYMENT_STATUS_LABELS[order.paymentStatus] ??
                order.paymentStatus}
            </span>
          </div>

          {/* Customer & delivery info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="mb-2 flex items-center gap-2 text-slate-500">
                <User className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase">
                  Client
                </span>
              </div>
              <p className="text-sm font-medium text-slate-800">
                {order.deliveryAddressName ?? `User #${order.userId}`}
              </p>
              {order.deliveryAddressDetails && (
                <p className="mt-1 text-xs text-slate-500">
                  {order.deliveryAddressDetails}
                </p>
              )}
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="mb-2 flex items-center gap-2 text-slate-500">
                <MapPin className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase">
                  Livraison
                </span>
              </div>
              <p className="text-sm text-slate-700">
                {order.deliveryAddressName ?? '—'}
              </p>
              {order.driverName && (
                <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                  <Truck className="h-3 w-3" />
                  Chauffeur: {order.driverName}
                  {order.driverPhone && ` · ${order.driverPhone}`}
                </p>
              )}
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">
              Articles commandés
            </h3>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-lg border border-slate-200 p-3"
                >
                  {item.imageUrl?.[0] ? (
                    <img
                      src={item.imageUrl[0]}
                      alt={item.title}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                      —
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      Qté: {item.quantity}
                      {item.instructions && ` · ${item.instructions}`}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">
                    {(item.price * item.quantity).toFixed(2)} FCFA
                  </span>
                </div>
              ))}
              {items.length === 0 && (
                <p className="text-sm text-slate-400">Aucun article</p>
              )}
            </div>
          </div>

          {/* Payment & totals */}
          <div className="rounded-lg bg-slate-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-slate-600">
              <CreditCard className="h-4 w-4" />
              <span className="text-sm font-semibold">
                Paiement: {order.paymentMethod ?? '—'}
              </span>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Sous-total</span>
                <span>{order.orderTotal.toFixed(2)} FCFA</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Frais de livraison</span>
                <span>{order.deliveryFee.toFixed(2)} FCFA</span>
              </div>
              {order.discountAmount ? (
                <div className="flex justify-between text-emerald-600">
                  <span>Remise</span>
                  <span>-{order.discountAmount.toFixed(2)} FCFA</span>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-slate-200 pt-1.5 text-base font-bold text-slate-800">
                <span>Total</span>
                <span>{order.grandTotal.toFixed(2)} FCFA</span>
              </div>
            </div>
          </div>

          {/* Status actions */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">
              Changer le statut
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.values(ORDER_STATUS).map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange(order.id, s)}
                  disabled={updating || order.orderStatus === s}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
                    ORDER_STATUS_COLORS[s] ??
                    'border-slate-200 bg-white text-slate-600'
                  } ${order.orderStatus === s ? 'ring-2 ring-orange-500/30' : 'hover:opacity-80'}`}
                >
                  {ORDER_STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>

          {order.notes && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <Clock className="h-3.5 w-3.5" />
                Notes du client
              </p>
              <p className="mt-1 text-sm text-amber-800">{order.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
