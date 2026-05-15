import { createBrowserRouter, Navigate, useRouteError, Link } from 'react-router';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import CreateInvoice from './pages/CreateInvoice';
import InvoiceDetails from './pages/InvoiceDetails';
import Customers from './pages/Customers';
import Products from './pages/Products';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { AlertCircle } from 'lucide-react';
import { Button } from './components/ui/button';

function RouteErrorBoundary() {
  const error = useRouteError() as any;
  const message = error?.message || error?.statusText || 'An unexpected error occurred.';
  return (
    <div className="flex items-center justify-center min-h-screen p-6 bg-background">
      <div className="w-full max-w-md text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-sm text-muted-foreground mt-1 font-mono break-all">{message}</p>
        </div>
        <div className="flex justify-center gap-3">
          <Button variant="outline" onClick={() => window.location.reload()}>Reload page</Button>
          <Link to="/"><Button className="bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white">Go to Dashboard</Button></Link>
        </div>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    // Pathless guard — wraps all protected pages without consuming a URL segment
    Component: ProtectedRoute,
    children: [
      {
        path: '/',
        Component: Layout,
        errorElement: <RouteErrorBoundary />,
        children: [
          { index: true, Component: Dashboard },
          { path: 'invoices', Component: Invoices },
          { path: 'invoices/create', Component: CreateInvoice },
          { path: 'invoices/:id', Component: InvoiceDetails },
          { path: 'customers', Component: Customers },
          { path: 'products', Component: Products },
          { path: 'settings', Component: Settings },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
