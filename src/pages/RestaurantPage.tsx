import { useEffect, useState } from 'react';
import {
  Store,
  Save,
  Loader2,
  MapPin,
  Image as ImageIcon,
  Check,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useRestaurant } from '@/hooks/useDashboard';
import {
  useUpdateRestaurant,
  useToggleAvailability,
  useOpeningHours,
  useSaveOpeningHours,
} from '@/hooks/useRestaurant';
import { PageHeader, LoadingState, ErrorState } from '@/components/ui';
import { DAY_OF_WEEK_ENUM, DAY_OF_WEEK_LABELS } from '@/constants';
import type { HoraireDTO } from '@/types';

export function RestaurantPage() {
  const { data: restaurant, isLoading, isError, refetch } = useRestaurant();
  const updateMutation = useUpdateRestaurant();
  const toggleMutation = useToggleAvailability();

  const [form, setForm] = useState({
    title: '',
    address: '',
    imageUrl: '',
    logoUrl: '',
    pickup: true,
    delivery: true,
    latitude: '',
    longitude: '',
  });

  useEffect(() => {
    if (restaurant) {
      setForm({
        title: restaurant.title ?? '',
        address: restaurant.address ?? '',
        imageUrl: restaurant.imageUrl ?? '',
        logoUrl: restaurant.logoUrl ?? '',
        pickup: restaurant.pickup,
        delivery: restaurant.delivery,
        latitude: restaurant.location?.latitude
          ? String(restaurant.location.latitude)
          : '',
        longitude: restaurant.location?.longitude
          ? String(restaurant.location.longitude)
          : '',
      });
    }
  }, [restaurant]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurant) return;
    try {
      await updateMutation.mutateAsync({
        id: restaurant.id,
        data: {
          title: form.title,
          address: form.address,
          imageUrl: form.imageUrl,
          logoUrl: form.logoUrl,
          pickup: form.pickup,
          delivery: form.delivery,
          location: {
            latitude: form.latitude ? parseFloat(form.latitude) : 0,
            longitude: form.longitude ? parseFloat(form.longitude) : 0,
            valid: true,
          },
        },
      });
      toast.success('Restaurant mis à jour');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  const handleToggle = async () => {
    if (!restaurant) return;
    try {
      await toggleMutation.mutateAsync({
        id: restaurant.id,
        isAvailable: !restaurant.available,
      });
      toast.success(
        restaurant.available ? 'Restaurant hors ligne' : 'Restaurant en ligne'
      );
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;
  if (!restaurant)
    return (
      <div className="flex h-48 items-center justify-center text-slate-500">
        Aucun restaurant associé à votre compte.
      </div>
    );

  return (
    <div>
      <PageHeader
        title="Mon restaurant"
        subtitle="Gérez les informations et la disponibilité"
        action={
          <button
            onClick={handleToggle}
            disabled={toggleMutation.isPending}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
              restaurant.available
                ? 'bg-rose-500 hover:bg-rose-600'
                : 'bg-emerald-500 hover:bg-emerald-600'
            }`}
          >
            {toggleMutation.isPending && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {restaurant.available ? (
              <>
                <X className="h-4 w-4" />
                Mettre hors ligne
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Mettre en ligne
              </>
            )}
          </button>
        }
      />

      {/* Cover & logo preview */}
      <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-40 bg-gradient-to-br from-orange-400 to-rose-400">
          {restaurant.imageUrl && (
            <img
              src={restaurant.imageUrl}
              alt="cover"
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="flex items-end gap-4 px-6 pb-4">
          <div className="-mt-10 h-20 w-20 overflow-hidden rounded-xl border-4 border-white bg-white shadow-md">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt="logo"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-orange-50">
                <Store className="h-8 w-8 text-orange-500" />
              </div>
            )}
          </div>
          <div className="pb-1">
            <h2 className="text-lg font-bold text-slate-800">
              {restaurant.title}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                restaurant.available
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  restaurant.available ? 'bg-emerald-500' : 'bg-red-400'
                }`}
              />
              {restaurant.available ? 'En ligne' : 'Hors ligne'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Info form */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-semibold text-slate-800">
            Informations générales
          </h3>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Nom du restaurant
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Adresse
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  placeholder="123 Rue Example, Ville"
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                <ImageIcon className="mr-1 inline h-4 w-4" />
                URL de la bannière
              </label>
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm({ ...form, imageUrl: e.target.value })
                }
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                <ImageIcon className="mr-1 inline h-4 w-4" />
                URL du logo
              </label>
              <input
                type="url"
                value={form.logoUrl}
                onChange={(e) =>
                  setForm({ ...form, logoUrl: e.target.value })
                }
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Latitude
                </label>
                <input
                  type="text"
                  value={form.latitude}
                  onChange={(e) =>
                    setForm({ ...form, latitude: e.target.value })
                  }
                  placeholder="48.8566"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Longitude
                </label>
                <input
                  type="text"
                  value={form.longitude}
                  onChange={(e) =>
                    setForm({ ...form, longitude: e.target.value })
                  }
                  placeholder="2.3522"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                />
              </div>
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.pickup}
                  onChange={(e) =>
                    setForm({ ...form, pickup: e.target.checked })
                  }
                  className="rounded border-slate-300"
                />
                Retrait sur place
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.delivery}
                  onChange={(e) =>
                    setForm({ ...form, delivery: e.target.checked })
                  }
                  className="rounded border-slate-300"
                />
                Livraison
              </label>
            </div>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {updateMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Enregistrer
            </button>
          </form>
        </div>

        {/* Opening hours */}
        <OpeningHoursCard restaurantId={restaurant.id} />
      </div>
    </div>
  );
}

function OpeningHoursCard({ restaurantId }: { restaurantId: number }) {
  const { data: hours, isLoading } = useOpeningHours(restaurantId);
  const saveMutation = useSaveOpeningHours();
  const [schedule, setSchedule] = useState<HoraireDTO[]>([]);

  useEffect(() => {
    if (hours && hours.length > 0) {
      setSchedule(hours);
    } else {
      setSchedule(
        DAY_OF_WEEK_ENUM.map((day) => ({
          id: 0,
          jour: day,
          heureOuverture: '09:00',
          heureFermeture: '22:00',
          ferme: false,
        }))
      );
    }
  }, [hours]);

  const updateHour = (index: number, field: keyof HoraireDTO, value: string | boolean) => {
    setSchedule((prev) =>
      prev.map((h, i) => (i === index ? { ...h, [field]: value } : h))
    );
  };

  const handleSave = async () => {
    try {
      await saveMutation.mutateAsync({ restaurantId, hours: schedule });
      toast.success('Horaires enregistrés');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-base font-semibold text-slate-800">
        Horaires d'ouverture
      </h3>
      {isLoading ? (
        <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
      ) : (
        <div className="space-y-3">
          {schedule.map((h, i) => (
            <div key={i} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  {DAY_OF_WEEK_LABELS[h.jour] ?? h.jour}
                </span>
                <label className="flex items-center gap-1.5 text-xs text-slate-500">
                  <input
                    type="checkbox"
                    checked={!h.ferme}
                    onChange={(e) => updateHour(i, 'ferme', !e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Ouvert
                </label>
              </div>
              {!h.ferme && (
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={h.heureOuverture}
                    onChange={(e) =>
                      updateHour(i, 'heureOuverture', e.target.value)
                    }
                    className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs outline-none focus:border-orange-500"
                  />
                  <input
                    type="time"
                    value={h.heureFermeture}
                    onChange={(e) =>
                      updateHour(i, 'heureFermeture', e.target.value)
                    }
                    className="flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs outline-none focus:border-orange-500"
                  />
                </div>
              )}
            </div>
          ))}
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-800 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 disabled:opacity-60"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Enregistrer les horaires
          </button>
        </div>
      )}
    </div>
  );
}
