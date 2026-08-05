import { useState } from 'react';
import {
  Percent,
  Plus,
  Trash2,
  Power,
  Tag,
  X,
  Loader2,
  TrendingDown,
  UtensilsCrossed,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  useActivePromos,
  usePromoCodes,
  useCreatePromoCode,
  useTogglePromoCode,
  useDeletePromoCode,
  useDeactivateFoodPromo,
} from '@/hooks/usePromotions';
import { useRestaurant, useRestaurantFoods } from '@/hooks/useDashboard';
import { useCategories } from '@/hooks/useCategories';
import {
  PageHeader,
  LoadingState,
  ErrorState,
  EmptyState,
  Badge,
} from '@/components/ui';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import {
  PROMO_CODE_TYPE,
  PROMO_CODE_TYPE_LABELS,
  PROMO_CODE_SCOPE,
  PROMO_CODE_SCOPE_LABELS,
} from '@/constants';
import type { PromoCode } from '@/types';

const emptyForm = {
  code: '',
  type: PROMO_CODE_TYPE.PERCENT as string,
  value: '',
  minOrderAmount: '0',
  maxUses: '100',
  oneUsePerUser: false,
  startDate: '',
  endDate: '',
  scope: PROMO_CODE_SCOPE.ALL as string,
  foodIds: [] as number[],
  categoryIds: [] as number[],
};

export function PromotionsPage() {
  const { data: promos, isLoading: promosLoading } = useActivePromos();
  const {
    data: promoCodes,
    isLoading: codesLoading,
    isError,
  } = usePromoCodes();
  const createMutation = useCreatePromoCode();
  const toggleMutation = useTogglePromoCode();
  const deleteMutation = useDeletePromoCode();
  const deactivateFoodPromo = useDeactivateFoodPromo();

  const { data: restaurant } = useRestaurant();
  const restaurantId = restaurant?.id;
  const { data: restaurantFoods, isLoading: foodsLoading } =
    useRestaurantFoods(restaurantId);
  const { data: categories, isLoading: categoriesLoading } = useCategories();

  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const toggleFoodId = (id: number) => {
    setForm((f) => ({
      ...f,
      foodIds: f.foodIds.includes(id)
        ? f.foodIds.filter((x) => x !== id)
        : [...f.foodIds, id],
    }));
  };

  const toggleCategoryId = (id: number) => {
    setForm((f) => ({
      ...f,
      categoryIds: f.categoryIds.includes(id)
        ? f.categoryIds.filter((x) => x !== id)
        : [...f.categoryIds, id],
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.value) {
      toast.error('Code et valeur sont obligatoires');
      return;
    }
    if (form.scope === PROMO_CODE_SCOPE.FOODS && form.foodIds.length === 0) {
      toast.error('Sélectionnez au moins un plat');
      return;
    }
    if (
      form.scope === PROMO_CODE_SCOPE.CATEGORIES &&
      form.categoryIds.length === 0
    ) {
      toast.error('Sélectionnez au moins une catégorie');
      return;
    }
    try {
      await createMutation.mutateAsync({
        code: form.code.toUpperCase(),
        type: form.type,
        value: parseFloat(form.value),
        minOrderAmount: parseFloat(form.minOrderAmount) || 0,
        maxUses: parseInt(form.maxUses, 10) || 100,
        oneUsePerUser: form.oneUsePerUser,
        active: true,
        startDate: form.startDate || new Date().toISOString().split('T')[0],
        endDate:
          form.endDate ||
          new Date(Date.now() + 30 * 86400000)
            .toISOString()
            .split('T')[0],
        scope: form.scope,
        foodIds:
          form.scope === PROMO_CODE_SCOPE.FOODS ? form.foodIds : [],
        categoryIds:
          form.scope === PROMO_CODE_SCOPE.CATEGORIES
            ? form.categoryIds
            : [],
      });
      toast.success('Code promo créé');
      setModalOpen(false);
      setForm(emptyForm);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  const handleToggle = async (code: PromoCode) => {
    setTogglingId(code.id);
    try {
      await toggleMutation.mutateAsync(code.id);
      toast.success('Statut modifié');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success('Code supprimé');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    } finally {
      setDeleteId(null);
    }
  };

  const handleDeactivateFoodPromo = async (foodId: number) => {
    try {
      await deactivateFoodPromo.mutateAsync(foodId);
      toast.success('Promotion désactivée');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  return (
    <div>
      <PageHeader
        title="Promotions"
        subtitle="Gérez vos promotions et codes promo"
        action={
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            Nouveau code
          </button>
        }
      />

      {/* Active food promos */}
      <div className="mb-6">
        <h2 className="mb-3 text-base font-semibold text-slate-700">
          Plats en promotion
        </h2>
        {promosLoading ? (
          <LoadingState />
        ) : !promos || promos.length === 0 ? (
          <EmptyState
            icon={<TrendingDown className="h-12 w-12" />}
            title="Aucune promotion active"
            message="Aucun plat n'est actuellement en promotion."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {promos.map((food) => (
              <div
                key={food.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {food.imageUrl?.[0] ? (
                      <img
                        src={food.imageUrl[0]}
                        alt={food.title}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-50">
                        <Tag className="h-6 w-6 text-orange-500" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {food.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-xs text-slate-400 line-through">
                          {food.price.toFixed(2)} FCFA
                        </span>
                        <span className="text-sm font-bold text-emerald-600">
                          {food.promoPrice?.toFixed(2)} FCFA
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                    {food.promoQuantityUsed ?? 0} /{' '}
                    {food.promoQuantityLimit ?? 0} utilisées
                  </Badge>
                  <button
                    onClick={() => handleDeactivateFoodPromo(food.id)}
                    className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Désactiver
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Promo codes */}
      <div>
        <h2 className="mb-3 text-base font-semibold text-slate-700">
          Codes promo
        </h2>
        {codesLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState />
        ) : !promoCodes || promoCodes.length === 0 ? (
          <EmptyState
            icon={<Percent className="h-12 w-12" />}
            title="Aucun code promo"
            message="Créez des codes promo pour attirer plus de clients."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Code
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Valeur
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Utilisations
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Portée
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
                  {promoCodes.map((code) => (
                    <tr key={code.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-sm font-bold text-slate-700">
                          {code.code}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {PROMO_CODE_TYPE_LABELS[code.type] ?? code.type}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        {code.type === PROMO_CODE_TYPE.PERCENT
                          ? `${code.value}%`
                          : `${code.value} FCFA`}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {code.uses} / {code.maxUses}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {!code.scope || code.scope === PROMO_CODE_SCOPE.ALL
                          ? 'Tout le menu'
                          : code.scope === PROMO_CODE_SCOPE.FOODS
                            ? `${code.foodIds?.length ?? 0} plat(s)`
                            : `${code.categoryIds?.length ?? 0} catégorie(s)`}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={
                            code.active
                              ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }
                        >
                          {code.active ? 'Actif' : 'Inactif'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleToggle(code)}
                            disabled={togglingId === code.id || deleteId === code.id}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                            title="Activer/Désactiver"
                          >
                            {togglingId === code.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => setDeleteId(code.id)}
                            disabled={togglingId === code.id || deleteId === code.id}
                            className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Create modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-800">
                Nouveau code promo
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4 px-6 py-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Code *
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="SUMMER25"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-orange-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                  >
                    <option value={PROMO_CODE_TYPE.PERCENT}>Pourcentage</option>
                    <option value={PROMO_CODE_TYPE.FIXED}>Montant fixe</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Valeur *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.value}
                    onChange={(e) =>
                      setForm({ ...form, value: e.target.value })
                    }
                    placeholder="25"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Montant min
                  </label>
                  <input
                    type="number"
                    value={form.minOrderAmount}
                    onChange={(e) =>
                      setForm({ ...form, minOrderAmount: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Max utilisations
                  </label>
                  <input
                    type="number"
                    value={form.maxUses}
                    onChange={(e) =>
                      setForm({ ...form, maxUses: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Portée du code
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.values(PROMO_CODE_SCOPE).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm({ ...form, scope: s })}
                      className={`rounded-lg border px-2 py-2 text-xs font-medium transition ${
                        form.scope === s
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {PROMO_CODE_SCOPE_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              {form.scope === PROMO_CODE_SCOPE.FOODS && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Plats concernés * ({form.foodIds.length} sélectionné(s))
                  </label>
                  {foodsLoading ? (
                    <LoadingState />
                  ) : !restaurantFoods || restaurantFoods.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      Aucun plat disponible.
                    </p>
                  ) : (
                    <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-2">
                      {restaurantFoods.map((food) => {
                        const selected = form.foodIds.includes(food.id);
                        return (
                          <button
                            key={food.id}
                            type="button"
                            onClick={() => toggleFoodId(food.id)}
                            className={`flex items-center gap-2 rounded-lg border p-2 text-left transition ${
                              selected
                                ? 'border-orange-500 bg-orange-50'
                                : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {food.imageUrl?.[0] ? (
                              <img
                                src={food.imageUrl[0]}
                                alt={food.title}
                                className="h-10 w-10 flex-shrink-0 rounded-md object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-slate-100">
                                <UtensilsCrossed className="h-4 w-4 text-slate-400" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium text-slate-800">
                                {food.title}
                              </p>
                              <p className="text-xs text-slate-500">
                                {food.price.toFixed(2)} FCFA
                              </p>
                            </div>
                            <input
                              type="checkbox"
                              readOnly
                              checked={selected}
                              className="h-4 w-4 flex-shrink-0 rounded border-slate-300"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {form.scope === PROMO_CODE_SCOPE.CATEGORIES && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Catégories concernées * (
                    {form.categoryIds.length} sélectionnée(s))
                  </label>
                  {categoriesLoading ? (
                    <LoadingState />
                  ) : !categories || categories.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      Aucune catégorie disponible.
                    </p>
                  ) : (
                    <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto rounded-lg border border-slate-200 p-2">
                      {categories.map((cat) => {
                        const selected = form.categoryIds.includes(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => toggleCategoryId(cat.id)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                              selected
                                ? 'border-orange-500 bg-orange-50 text-orange-700'
                                : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {cat.title}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Début
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm({ ...form, startDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Fin
                  </label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) =>
                      setForm({ ...form, endDate: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.oneUsePerUser}
                  onChange={(e) =>
                    setForm({ ...form, oneUsePerUser: e.target.checked })
                  }
                  className="rounded border-slate-300"
                />
                Une seule utilisation par client
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                >
                  {createMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Supprimer ce code promo ?"
        message="Cette action est irréversible."
        confirmLabel="Supprimer"
        variant="danger"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
