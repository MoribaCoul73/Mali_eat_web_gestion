import { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  UtensilsCrossed,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useRestaurant } from '@/hooks/useDashboard';
import {
  useFoods,
  useDeleteFood,
  useToggleFoodAvailability,
} from '@/hooks/useFoods';
import { useCategories } from '@/hooks/useCategories';
import {
  PageHeader,
  LoadingState,
  ErrorState,
  EmptyState,
  Badge,
} from '@/components/ui';
import { FoodFormModal } from '@/components/FoodFormModal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DEFAULT_PAGE_SIZE } from '@/constants';
import type { FoodDTO } from '@/types';

type SortField = 'title' | 'price' | 'available';

export function FoodsPage() {
  const { data: restaurant } = useRestaurant();
  const restaurantId = restaurant?.id;
  const { data: foods, isLoading, isError, refetch } = useFoods(restaurantId);
  const { data: categories } = useCategories();

  const deleteMutation = useDeleteFood();
  const toggleMutation = useToggleFoodAvailability();

  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('title');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editFood, setEditFood] = useState<FoodDTO | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    let list = foods ?? [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (f) =>
          f.title.toLowerCase().includes(q) ||
          (f.description ?? '').toLowerCase().includes(q)
      );
    }
    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'title') cmp = a.title.localeCompare(b.title);
      else if (sortField === 'price') cmp = a.price - b.price;
      else cmp = Number(a.available) - Number(b.available);
      return sortAsc ? cmp : -cmp;
    });
    return sorted;
  }, [foods, search, sortField, sortAsc]);

  const categoryById = useMemo(
    () => new Map((categories ?? []).map((c) => [c.id, c])),
    [categories]
  );

  const totalPages = Math.ceil(filtered.length / DEFAULT_PAGE_SIZE);
  const paginated = filtered.slice(
    page * DEFAULT_PAGE_SIZE,
    (page + 1) * DEFAULT_PAGE_SIZE
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleToggle = async (food: FoodDTO) => {
    try {
      await toggleMutation.mutateAsync({
        id: food.id,
        isAvailable: !food.available,
      });
      toast.success(food.available ? 'Plat désactivé' : 'Plat activé');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success('Plat supprimé');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Gestion des plats"
        subtitle="Créez, modifiez et gérez la disponibilité de vos plats"
        action={
          <button
            onClick={() => {
              setEditFood(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <Plus className="h-4 w-4" />
            Ajouter un plat
          </button>
        }
      />

      {isLoading ? (
        <LoadingState label="Chargement des plats..." />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : filtered.length === 0 && !search ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-12 w-12" />}
          title="Aucun plat"
          message="Commencez par ajouter votre premier plat au menu."
          action={
            <button
              onClick={() => setModalOpen(true)}
              className="mt-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Ajouter un plat
            </button>
          }
        />
      ) : (
        <>
          {/* Search & filters */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder="Rechercher un plat..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
            <p className="text-sm text-slate-500">
              {filtered.length} plat{filtered.length > 1 ? 's' : ''}
            </p>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Plat
                    </th>
                    <th
                      className="cursor-pointer px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500 hover:text-slate-700"
                      onClick={() => handleSort('title')}
                    >
                      <span className="inline-flex items-center gap-1">
                        Nom
                        <ArrowUpDown className="h-3 w-3" />
                      </span>
                    </th>
                    <th
                      className="cursor-pointer px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500 hover:text-slate-700"
                      onClick={() => handleSort('price')}
                    >
                      <span className="inline-flex items-center gap-1">
                        Prix
                        <ArrowUpDown className="h-3 w-3" />
                      </span>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                      Catégorie
                    </th>
                    <th
                      className="cursor-pointer px-4 py-3 text-left text-xs font-semibold uppercase text-slate-500 hover:text-slate-700"
                      onClick={() => handleSort('available')}
                    >
                      <span className="inline-flex items-center gap-1">
                        Statut
                        <ArrowUpDown className="h-3 w-3" />
                      </span>
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginated.map((food) => {
                    const cat =
                      food.categoryId !== undefined
                        ? categoryById.get(food.categoryId)
                        : undefined;
                    return (
                      <tr key={food.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          {food.imageUrl && food.imageUrl[0] ? (
                            <img
                              src={food.imageUrl[0]}
                              alt={food.title}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                              <UtensilsCrossed className="h-5 w-5 text-slate-400" />
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-slate-800">
                            {food.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {food.time}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                          {food.price.toFixed(2)} FCFA
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">
                          {cat?.title ?? '—'}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggle(food)}
                            disabled={toggleMutation.isPending}
                          >
                            <Badge
                              className={
                                food.available
                                  ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }
                            >
                              {food.available ? 'Disponible' : 'Indisponible'}
                            </Badge>
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditFood(food);
                                setModalOpen(true);
                              }}
                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setDeleteId(food.id)}
                              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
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

      <FoodFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        restaurantId={restaurantId!}
        categories={categories ?? []}
        food={editFood}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Supprimer ce plat ?"
        message="Cette action est irréversible. Le plat sera définitivement supprimé."
        confirmLabel="Supprimer"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
