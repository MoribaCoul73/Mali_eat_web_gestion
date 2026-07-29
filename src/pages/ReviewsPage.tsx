import { useMemo } from 'react';
import { Star, MessageSquare, User } from 'lucide-react';
import { useReviews, useAverageRating } from '@/hooks/useReviews';
import { useRestaurant } from '@/hooks/useDashboard';
import {
  PageHeader,
  LoadingState,
  ErrorState,
  EmptyState,
} from '@/components/ui';

export function ReviewsPage() {
  const { data: restaurant } = useRestaurant();
  const { data: reviews, isLoading, isError } = useReviews();
  const { data: avgRating } = useAverageRating(restaurant?.id);

  const stats = useMemo(() => {
    const list = reviews ?? [];
    const distribution = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: list.filter((r) => Math.round(r.rating) === stars).length,
    }));
    return {
      total: list.length,
      average: avgRating ?? 0,
      distribution,
    };
  }, [reviews, avgRating]);

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState />;

  return (
    <div>
      <PageHeader
        title="Avis clients"
        subtitle="Consultez les retours de vos clients"
      />

      {(!reviews || reviews.length === 0) ? (
        <EmptyState
          icon={<Star className="h-12 w-12" />}
          title="Aucun avis"
          message="Les avis de vos clients apparaîtront ici."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Summary */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="text-center">
              <p className="text-4xl font-bold text-slate-800">
                {stats.average.toFixed(1)}
              </p>
              <div className="mt-2 flex justify-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-5 w-5 ${
                      s <= Math.round(stats.average)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-500">
                {stats.total} avis au total
              </p>
            </div>

            <div className="mt-6 space-y-2">
              {stats.distribution.map((d) => (
                <div key={d.stars} className="flex items-center gap-2">
                  <span className="flex w-12 items-center gap-0.5 text-xs text-slate-600">
                    {d.stars}
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-yellow-400"
                      style={{
                        width: `${
                          stats.total > 0
                            ? (d.count / stats.total) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <span className="w-8 text-right text-xs text-slate-500">
                    {d.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews list */}
          <div className="lg:col-span-2 space-y-4">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                      <User className="h-5 w-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Client #{review.userId}
                      </p>
                      {review.orderId && (
                        <p className="text-xs text-slate-500">
                          Commande #{review.orderId}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s <= review.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <div className="mt-3 flex items-start gap-2">
                    <MessageSquare className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
                    <p className="text-sm text-slate-600">{review.comment}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
