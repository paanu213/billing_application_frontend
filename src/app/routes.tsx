import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import Invoices from './pages/Invoices';
import CreateInvoice from './pages/CreateInvoice';
import InvoiceDetails from './pages/InvoiceDetails';
import Customers from './pages/Customers';
import Products from './pages/Products';
import Settings from './pages/Settings';
import Login from './pages/Login';

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/',
    Component: Layout,
    children: [
      {
        index: true,
        Component: Dashboard,
      },
      {
        path: 'invoices',
        Component: Invoices,
      },
      {
        path: 'invoices/create',
        Component: CreateInvoice,
      },
      {
        path: 'invoices/:id',
        Component: InvoiceDetails,
      },
      {
        path: 'customers',
        Component: Customers,
      },
      {
        path: 'products',
        Component: Products,
      },
      {
        path: 'settings',
        Component: Settings,
      },
    ],
  },
]);