import { useState, useEffect } from 'react';
import { Search, Phone, FileText, AlertCircle, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Link } from 'react-router';
import { API_BASE_URL } from '../config/api';
import { authenticatedFetch } from '../utils/auth';

interface Customer {
  id: number;
  customerName: string;
  mobileNumber: string;
  companyId: number;
  createdAt: string;
  totalInvoices: number;
  totalInvoiced: number;
  outstanding: number;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);

const getInitials = (name: string | null | undefined) =>
  (name ?? '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await authenticatedFetch(`${API_BASE_URL}/customers/customer-list`);
        if (!res.ok) throw new Error('Failed to load customers');
        const data = await res.json();
        setCustomers(data);
      } catch (err: any) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = customers.filter(c =>
    (c.customerName ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.mobileNumber ?? '').includes(searchQuery)
  );

  const totalOutstanding = customers.reduce((s, c) => s + c.outstanding, 0);
  const withOutstanding  = customers.filter(c => c.outstanding > 0).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#6366f1]/30 border-t-[#6366f1] rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading customers…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-6">
        <div className="w-full max-w-md text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Failed to load customers</h2>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
          </div>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={() => window.location.reload()}>Try again</Button>
            <Button asChild className="bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white">
              <Link to="/">Go to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Customers</h1>
          <p className="text-muted-foreground mt-1">
            Customers are created automatically when you create invoices
          </p>
        </div>
        <Link to="/invoices/create">
          <Button className="bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white">
            <FileText className="w-4 h-4 mr-2" />
            New Invoice
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Customers</p>
            <p className="text-2xl font-semibold mt-1">{customers.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">With Outstanding</p>
            <p className="text-2xl font-semibold mt-1 text-amber-500">{withOutstanding}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Outstanding</p>
            <p className="text-2xl font-semibold mt-1 text-amber-500">₹{fmt(totalOutstanding)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or mobile…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Empty state */}
      {customers.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-1">No customers yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Customers are added automatically when you create invoices.
            </p>
            <Link to="/invoices/create">
              <Button className="bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white">
                Create first invoice
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((customer) => (
              <Card key={customer.id} className="hover:shadow-lg transition-shadow duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-[#6366f1]/10 text-[#6366f1] font-semibold">
                        {getInitials(customer.customerName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base">{customer.customerName ?? '—'}</CardTitle>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                        <Phone className="w-3.5 h-3.5" />
                        +91 {customer.mobileNumber ?? '—'}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Total Invoices</span>
                    <span className="font-medium text-foreground">{customer.totalInvoices}</span>
                  </div>
                  <div className="pt-2 border-t border-border grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Total Invoiced</p>
                      <p className="text-sm font-semibold text-foreground mt-1">₹{fmt(customer.totalInvoiced)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Outstanding</p>
                      <p className={`text-sm font-semibold mt-1 ${customer.outstanding > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                        ₹{fmt(customer.outstanding)}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground pt-1">
                    Since {new Date(customer.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {filtered.length === 0 && (
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-muted-foreground text-sm">No customers match your search</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
