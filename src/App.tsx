import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from '@/components/ProtectedRoute';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { LoadingState } from '@/components/ui';

const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const VerifyOtpPage = lazy(() =>
  import('@/pages/VerifyOtpPage').then((m) => ({ default: m.VerifyOtpPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const FoodsPage = lazy(() =>
  import('@/pages/FoodsPage').then((m) => ({ default: m.FoodsPage }))
);
const CategoriesPage = lazy(() =>
  import('@/pages/CategoriesPage').then((m) => ({
    default: m.CategoriesPage,
  }))
);
const RestaurantPage = lazy(() =>
  import('@/pages/RestaurantPage').then((m) => ({
    default: m.RestaurantPage,
  }))
);
const OrdersPage = lazy(() =>
  import('@/pages/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const DeliveriesPage = lazy(() =>
  import('@/pages/DeliveriesPage').then((m) => ({
    default: m.DeliveriesPage,
  }))
);
const ReviewsPage = lazy(() =>
  import('@/pages/ReviewsPage').then((m) => ({ default: m.ReviewsPage }))
);
const PromotionsPage = lazy(() =>
  import('@/pages/PromotionsPage').then((m) => ({
    default: m.PromotionsPage,
  }))
);
const PaymentsPage = lazy(() =>
  import('@/pages/PaymentsPage').then((m) => ({ default: m.PaymentsPage }))
);
const NotificationsPage = lazy(() =>
  import('@/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                borderRadius: '10px',
                background: '#1e293b',
                color: '#fff',
              },
            }}
          />
          <Suspense fallback={<LoadingState label="Chargement..." />}>
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />
              <Route path="/verify-otp" element={<VerifyOtpPage />} />
              <Route
                path="/forgot-password"
                element={<ForgotPasswordPage />}
              />

              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/foods" element={<FoodsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/restaurant" element={<RestaurantPage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/deliveries" element={<DeliveriesPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/promotions" element={<PromotionsPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route
                  path="/notifications"
                  element={<NotificationsPage />}
                />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              <Route path="*" element={<LoginPage />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
