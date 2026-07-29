import { useEffect, useState } from 'react';
import { X, Loader2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { FoodDTO } from '@/types';
import {
  useCreateFood,
  useUpdateFood,
} from '@/hooks/useFoods';
import type { CategoryDTO } from '@/types';

interface FoodFormModalProps {
  open: boolean;
  onClose: () => void;
  restaurantId: number;
  categories: CategoryDTO[];
  food?: FoodDTO | null;
}

export function FoodFormModal({
  open,
  onClose,
  restaurantId,
  categories,
  food,
}: FoodFormModalProps) {
  const isEdit = !!food;
  const createMutation = useCreateFood();
  const updateMutation = useUpdateFood();

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    time: '',
    categoryId: '',
    imageUrl: '',
    available: true,
  });
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [imageUrlList, setImageUrlList] = useState<string[]>([]);

  useEffect(() => {
    if (food) {
      setForm({
        title: food.title ?? '',
        description: food.description ?? '',
        price: String(food.price ?? ''),
        time: food.time ?? '',
        categoryId: food.categoryId ? String(food.categoryId) : '',
        imageUrl: '',
        available: food.available,
      });
      setTags(food.foodTags ?? []);
      setImageUrlList(food.imageUrl ?? []);
    } else {
      setForm({
        title: '',
        description: '',
        price: '',
        time: '',
        categoryId: '',
        imageUrl: '',
        available: true,
      });
      setTags([]);
      setImageUrlList([]);
    }
  }, [food, open]);

  if (!open) return null;

  const handleAddTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setTagInput('');
    }
  };

  const handleAddImageUrl = () => {
    const url = form.imageUrl.trim();
    if (url && !imageUrlList.includes(url)) {
      setImageUrlList([...imageUrlList, url]);
      setForm({ ...form, imageUrl: '' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price) {
      toast.error('Le nom et le prix sont obligatoires');
      return;
    }
    const payload: Partial<FoodDTO> = {
      title: form.title,
      description: form.description,
      price: parseFloat(form.price),
      time: form.time || '15-20 min',
      categoryId: form.categoryId ? parseInt(form.categoryId, 10) : undefined,
      foodTags: tags,
      imageUrl: imageUrlList,
      available: form.available,
      restaurantId,
    };

    try {
      if (isEdit && food) {
        await updateMutation.mutateAsync({ id: food.id, data: payload });
        toast.success('Plat modifié');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Plat créé');
      }
      onClose();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message ?? 'Erreur');
    }
  };

  const submitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-800">
            {isEdit ? 'Modifier le plat' : 'Nouveau plat'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Nom du plat *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex: Thieboudienne"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              placeholder="Décrivez le plat..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Prix (FCFA) *
              </label>
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Temps de préparation
              </label>
              <input
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="15-20 min"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Catégorie
            </label>
            <select
              value={form.categoryId}
              onChange={(e) =>
                setForm({ ...form, categoryId: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            >
              <option value="">Sélectionner...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Tags
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Ex: épicé, végétarien"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="rounded-lg bg-slate-100 px-3 text-slate-600 hover:bg-slate-200"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => setTags(tags.filter((x) => x !== t))}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Image URLs */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Images (URLs)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm({ ...form, imageUrl: e.target.value })
                }
                placeholder="https://..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="rounded-lg bg-slate-100 px-3 text-slate-600 hover:bg-slate-200"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {imageUrlList.length > 0 && (
              <div className="mt-2 space-y-2">
                {imageUrlList.map((url, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <img
                      src={url}
                      alt=""
                      className="h-8 w-8 rounded object-cover"
                    />
                    <span className="flex-1 truncate text-xs text-slate-600">
                      {url}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setImageUrlList(imageUrlList.filter((_, x) => x !== i))
                      }
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) =>
                setForm({ ...form, available: e.target.checked })
              }
              className="rounded border-slate-300"
            />
            Disponible à la vente
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
