import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { lazy, Suspense, ReactNode } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardSkeleton, TableSkeleton, POSSkeleton } from "@/components/PageSkeleton";

const PageFallback = () => null;

const LoginPage = lazy(() => import("./pages/LoginPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const SalesPage = lazy(() => import("./pages/SalesPage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const InventoryPage = lazy(() => import("./pages/InventoryPage"));
const SuppliersPage = lazy(() => import("./pages/SuppliersPage"));
const UsersPage = lazy(() => import("./pages/UsersPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const FullPageLoading = () => (
  <div className="flex h-screen items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

const HomeRedirect = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
};

const ProtectedRoute = ({ children, roles }: { children: ReactNode; roles?: string[] }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && user.role !== 'admin' && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<Suspense fallback={<FullPageLoading />}><PublicRoute><LoginPage /></PublicRoute></Suspense>} />
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Suspense fallback={<DashboardSkeleton />}><DashboardPage /></Suspense>} />
              <Route path="/sales" element={<Suspense fallback={<POSSkeleton />}><SalesPage /></Suspense>} />
              <Route path="/products" element={<ProtectedRoute roles={['admin', 'inventory_manager']}><Suspense fallback={<TableSkeleton />}><ProductsPage /></Suspense></ProtectedRoute>} />
              <Route path="/inventory" element={<ProtectedRoute roles={['admin', 'inventory_manager']}><Suspense fallback={<TableSkeleton />}><InventoryPage /></Suspense></ProtectedRoute>} />
              <Route path="/suppliers" element={<ProtectedRoute roles={['admin', 'inventory_manager']}><Suspense fallback={<TableSkeleton />}><SuppliersPage /></Suspense></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute roles={['admin']}><Suspense fallback={<DashboardSkeleton />}><ReportsPage /></Suspense></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute roles={['admin']}><Suspense fallback={<TableSkeleton />}><UsersPage /></Suspense></ProtectedRoute>} />
              <Route path="/profile" element={<Suspense fallback={<DashboardSkeleton />}><ProfilePage /></Suspense>} />
            </Route>
            <Route path="*" element={<Suspense fallback={<PageFallback />}><NotFound /></Suspense>} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
