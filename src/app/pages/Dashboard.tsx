import { useEffect, useRef, useState } from 'react';
import { DollarSign, FileText, TrendingUp, CheckCircle, Clock, AlertCircle, Eye, Download, Trash2, MoreVertical, CreditCard } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Link } from 'react-router';
import { Button } from '../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { API_BASE_URL } from '../config/api';
import { authenticatedFetch } from '../utils/auth';
import { toast } from 'sonner';
import InvoiceTemplate from '../components/InvoiceTemplate';
import UpdateBalanceModal from '../components/UpdateBalanceModal';

interface Stats {
  totalInvoices: number;
  paidInvoices: number;
  totalRevenue: number;
  outstanding: number;
}

interface MonthlyData {
  month: string;
  revenue: number;
  invoices: number;
}

interface RecentInvoice {
  id: number;
  eventType: string;
  finalAmount: number;
  pendingAmount: number;
  status: string;
  createdAt: string;
  Customer?: { customerName: string; mobileNumber: string };
  customerName?: string;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);

const statusConfig: Record<string, { label: string; className: string }> = {
  paid:    { label: 'Paid',    className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  sent:    { label: 'Sent',    className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  overdue: { label: 'Overdue', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  draft:   { label: 'Draft',   className: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' },
};

export default function Dashboard() {
  const [stats, setStats]             = useState<Stats | null>(null);
  const [revenueData, setRevenueData] = useState<MonthlyData[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoice[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [pdfInvoice, setPdfInvoice]   = useState<any>(null);
  const templateRef = useRef<HTMLDivElement>(null);
  const [balanceInvoice, setBalanceInvoice] = useState<RecentInvoice | null>(null);

  const handleDownloadPdf = async (invoiceId: number) => {
    setDownloadingId(invoiceId);
    try {
      const res  = await authenticatedFetch(`${API_BASE_URL}/invoices/invoice/${invoiceId}`);
      const data = await res.json();
      setPdfInvoice(data);
      // wait one tick for the hidden template to render
      await new Promise(r => setTimeout(r, 300));
      if (!templateRef.current) return;
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF       = (await import('jspdf')).jsPDF;
      const canvas  = await html2canvas(templateRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf     = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
      const pdfW    = pdf.internal.pageSize.getWidth();
      const pdfH    = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfW, pdfH);
      pdf.save(`Invoice-${String(invoiceId).padStart(4, '0')}.pdf`);
    } finally {
      setDownloadingId(null);
      setPdfInvoice(null);
    }
  };

  const handleDelete = (invoiceId: number) => {
    toast('Delete this invoice?', {
      description: 'This cannot be undone.',
      action: {
        label: 'Delete',
        onClick: async () => {
          const res = await authenticatedFetch(`${API_BASE_URL}/invoices/delete-invoice/${invoiceId}`, { method: 'DELETE' });
          if (res.ok) {
            setRecentInvoices(prev => prev.filter(i => i.id !== invoiceId));
            toast.success('Invoice deleted.');
          } else {
            toast.error('Failed to delete invoice.');
          }
        },
      },
      cancel: { label: 'Cancel', onClick: () => {} },
    });
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res  = await authenticatedFetch(`${API_BASE_URL}/invoices/dashboard-stats`);
        if (!res.ok) throw new Error('Failed to load dashboard data');
        const data = await res.json();
        setStats(data.stats);
        setRevenueData(data.revenueData);
        setRecentInvoices(data.recentInvoices);
      } catch (err: any) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = stats
    ? [
        {
          name: 'Total Revenue',
          value: `₹${fmt(stats.totalRevenue)}`,
          icon: TrendingUp,
          bgGradient: 'bg-gradient-to-br from-[#6366f1] to-[#8b5cf6]',
        },
        {
          name: 'Outstanding',
          value: `₹${fmt(stats.outstanding)}`,
          icon: DollarSign,
          bgGradient: 'bg-gradient-to-br from-[#f59e0b] to-[#f97316]',
        },
        {
          name: 'Total Invoices',
          value: stats.totalInvoices,
          icon: FileText,
          bgGradient: 'bg-gradient-to-br from-[#06b6d4] to-[#0ea5e9]',
        },
        {
          name: 'Paid Invoices',
          value: stats.paidInvoices,
          icon: CheckCircle,
          bgGradient: 'bg-gradient-to-br from-[#22c55e] to-[#10b981]',
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-[#6366f1]/30 border-t-[#6366f1] rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading dashboard…</p>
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
            <h2 className="text-xl font-semibold text-foreground">Failed to load dashboard</h2>
            <p className="text-sm text-muted-foreground mt-1">{error}</p>
          </div>
          <Button variant="outline" onClick={() => window.location.reload()}>Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Here's what's happening with your invoices.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Card key={stat.name} className={`${stat.bgGradient} border-0 hover:shadow-2xl hover:scale-105 transition-all duration-300`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-white/80 font-medium">{stat.name}</p>
                <p className="text-3xl font-bold text-white mt-2">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--foreground))' }} fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--foreground))' }} fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} name="Revenue (₹)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoice Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--foreground))' }} fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fill: 'hsl(var(--foreground))' }} fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                <Bar dataKey="invoices" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Invoices" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Hidden template for PDF generation */}
      {pdfInvoice && (
        <div style={{ position: 'absolute', top: '-9999px', left: '-9999px' }}>
          <InvoiceTemplate ref={templateRef} invoice={pdfInvoice} />
        </div>
      )}

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Invoices</CardTitle>
          <Link to="/invoices">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentInvoices.length === 0 ? (
            <div className="text-center py-10">
              <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No invoices yet</p>
              <Link to="/invoices/create">
                <Button size="sm" className="mt-3 bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white">
                  Create your first invoice
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    {['Invoice #', 'Customer', 'Date', 'Amount', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((invoice) => {
                    const sc = statusConfig[invoice.status] ?? statusConfig.draft;
                    return (
                      <tr key={invoice.id} className="border-b border-border/50 hover:bg-accent/50 transition-colors">
                        <td className="py-4 px-4">
                          <Link to={`/invoices/${invoice.id}`} className="font-medium text-[#6366f1] hover:underline">
                            #{invoice.id}
                          </Link>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-sm text-foreground">{invoice.Customer?.customerName ?? '—'}</p>
                          <p className="text-xs text-muted-foreground">{invoice.Customer?.mobileNumber ?? ''}</p>
                        </td>
                        <td className="py-4 px-4 text-sm text-muted-foreground">
                          {new Date(invoice.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-4 px-4 text-sm font-medium text-foreground">
                          ₹{fmt(invoice.finalAmount)}
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${sc.className}`}>
                            {sc.label}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Link to={`/invoices/${invoice.id}`}>
                              <Button variant="ghost" size="sm" aria-label="View Invoice Details">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </Link>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setBalanceInvoice(invoice)}>
                                  <CreditCard className="w-4 h-4 mr-2" /> Update Balance
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  disabled={downloadingId === invoice.id}
                                  onClick={() => handleDownloadPdf(invoice.id)}
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  {downloadingId === invoice.id ? 'Generating…' : 'PDF'}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() => handleDelete(invoice.id)}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {balanceInvoice && (
        <UpdateBalanceModal
          invoice={balanceInvoice}
          onClose={() => setBalanceInvoice(null)}
          onSuccess={() => {
            // re-fetch dashboard stats so table and summary cards update
            authenticatedFetch(`${API_BASE_URL}/invoices/dashboard-stats`)
              .then(r => r.json())
              .then(data => {
                setStats(data.stats);
                setRevenueData(data.revenueData);
                setRecentInvoices(data.recentInvoices);
              });
          }}
        />
      )}
    </div>
  );
}
