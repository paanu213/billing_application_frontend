import {
  DollarSign,
  FileText,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { dashboardStats, revenueData, mockInvoices } from '../data/mockData';
import { Badge } from '../components/ui/badge';
import { Link } from 'react-router';
import { Button } from '../components/ui/button';

export default function Dashboard() {
  const stats = [
    {
      name: 'Total Revenue',
      value: `₹${dashboardStats.totalRevenue.toLocaleString()}`,
      change: dashboardStats.revenueChange,
      icon: TrendingUp,
      color: 'text-white',
      bgGradient: 'bg-gradient-to-br from-[#6366f1] to-[#8b5cf6]',
      iconBg: 'bg-white/20',
    },
    {
      name: 'Outstanding',
      value: `₹${dashboardStats.outstanding.toLocaleString()}`,
      change: dashboardStats.outstandingChange,
      icon: DollarSign,
      color: 'text-white',
      bgGradient: 'bg-gradient-to-br from-[#f59e0b] to-[#f97316]',
      iconBg: 'bg-white/20',
    },
    {
      name: 'Total Invoices',
      value: dashboardStats.totalInvoices,
      change: dashboardStats.invoiceChange,
      icon: FileText,
      color: 'text-white',
      bgGradient: 'bg-gradient-to-br from-[#06b6d4] to-[#0ea5e9]',
      iconBg: 'bg-white/20',
    },
    {
      name: 'Paid Invoices',
      value: dashboardStats.paidInvoices,
      change: dashboardStats.paidChange,
      icon: CheckCircle,
      color: 'text-white',
      bgGradient: 'bg-gradient-to-br from-[#22c55e] to-[#10b981]',
      iconBg: 'bg-white/20',
    },
  ];

  const recentInvoices = mockInvoices.slice(0, 5);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      paid: 'default',
      sent: 'secondary',
      overdue: 'destructive',
      draft: 'outline',
    };
    return (
      <Badge variant={variants[status] || 'outline'} className="capitalize">
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here's what's happening with your invoices today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const isPositive = stat.change > 0;
          const TrendIcon = isPositive ? TrendingUp : TrendingDown;
          return (
            <Card key={stat.name} className={`${stat.bgGradient} border-0 hover:shadow-2xl hover:scale-105 transition-all duration-300`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl ${stat.iconBg} backdrop-blur-sm`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div
                    className={`flex items-center gap-1 text-sm font-semibold ${
                      isPositive ? 'text-white/90' : 'text-white/80'
                    }`}
                  >
                    <TrendIcon className="w-4 h-4" />
                    <span>{Math.abs(stat.change)}%</span>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-white/80 font-medium">{stat.name}</p>
                  <p className="text-3xl font-bold text-white mt-2">
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData} key="revenue-chart">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" key="grid-1" />
                <XAxis 
                  dataKey="month" 
                  stroke="hsl(var(--muted-foreground))" 
                  tick={{ fill: 'hsl(var(--foreground))' }}
                  fontSize={12} 
                  key="xaxis-1" 
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  tick={{ fill: 'hsl(var(--foreground))' }}
                  fontSize={12} 
                  key="yaxis-1" 
                />
                <Tooltip
                  key="tooltip-1"
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))',
                  }}
                />
                <Line
                  key="line-1"
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ fill: '#6366f1' }}
                  name="Revenue (₹)"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Invoice Count Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Invoice Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData} key="invoice-chart">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" key="grid-2" />
                <XAxis 
                  dataKey="month" 
                  stroke="hsl(var(--muted-foreground))" 
                  tick={{ fill: 'hsl(var(--foreground))' }}
                  fontSize={12} 
                  key="xaxis-2" 
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))" 
                  tick={{ fill: 'hsl(var(--foreground))' }}
                  fontSize={12} 
                  key="yaxis-2" 
                />
                <Tooltip
                  key="tooltip-2"
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))',
                  }}
                />
                <Bar
                  key="bar-1"
                  dataKey="invoices"
                  fill="#8b5cf6"
                  radius={[4, 4, 0, 0]}
                  name="Invoices"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Invoices</CardTitle>
          <Link to="/invoices">
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Invoice
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Customer
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Amount
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-border/50 hover:bg-accent/50 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <span className="font-medium text-[#6366f1] dark:text-[#818cf8]">
                        {invoice.invoiceNumber}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="text-sm text-foreground">
                          {invoice.clientName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {invoice.mobileNumber}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-muted-foreground">
                      {new Date(invoice.issueDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-sm font-medium text-foreground">
                      ₹{invoice.total.toLocaleString()}
                    </td>
                    <td className="py-4 px-4">
                      {getStatusBadge(invoice.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}