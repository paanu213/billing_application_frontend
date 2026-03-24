import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import {
  Plus,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Send,
  Copy,
} from "lucide-react";

// UI Components (Assuming shadcn/ui structure)
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";

// Define the structure of your Invoice based on your API
interface Invoice {
  id: string | number;
  invoiceNumber: string;
  customerName: string; // Matches your JS: invoice.customerName
  mobileNumber: string;
  eventStartDate: string;
  dueDate: string;
  finalAmount: number; // Matches your JS: invoice.finalAmount
  pendingAmount: number; // Matches your JS: invoice.pendingAmount
  status: string;
  eventType: string;
}

export default function Invoices() {
  const navigate = useNavigate();

  // --- State Management ---
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // --- Fetch Data from Backend ---
  const fetchInvoices = async () => {
    // Check for 'token' as per your JS code
    const token = localStorage.getItem("authToken");

    if (!token) {
      alert("Please login to continue");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        "http://localhost:5000/invoices/invoice-list",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to fetch invoices",
        );
      }

      const data = await response.json();
      setInvoices(data);
    } catch (error: any) {
      console.error("Fetch error:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // --- Filter Logic ---
  const filteredInvoices = invoices.filter((invoice) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      invoice.invoiceNumber
        ?.toLowerCase()
        .includes(searchLower) ||
      invoice.customerName
        ?.toLowerCase()
        .includes(searchLower) ||
      invoice.eventType?.toLowerCase().includes(searchLower);

    const matchesStatus =
      statusFilter === "all" || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // --- Helpers ---
  const getStatusBadge = (status: string | undefined) => {
    const safeStatus = status?.toLowerCase() || "pending";

    const variants: Record<
      string,
      | "default"
      | "secondary"
      | "destructive"
      | "outline"
      | "warning"
    > = {
      paid: "default", // Greenish
      pending: "outline", // Yellowish/Default
      overdue: "destructive", // Red
      sent: "secondary",
    };

    return (
      <Badge
        variant={variants[safeStatus] as any}
        className="capitalize"
      >
        {safeStatus}
      </Badge>
    );
  };

  const stats = [
    {
      label: "Total",
      value: invoices.length,
      color: "text-foreground",
    },
    {
      label: "Paid",
      value: invoices.filter((i) => i.status === "paid").length,
      color: "text-green-600 dark:text-green-400",
    },
    {
      label: "Pending",
      value: invoices.filter((i) => i.status === "pending")
        .length, // Changed from 'sent' to 'pending'
      color: "text-yellow-600 dark:text-yellow-400",
    },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Loading invoices from server...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Invoices
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your invoices
          </p>
        </div>
        <Link to="/invoices/create">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create Invoice
          </Button>
        </Link>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="hover:shadow-md transition-shadow"
          >
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">
                {stat.label}
              </p>
              <p
                className={`text-2xl font-semibold mt-1 ${stat.color}`}
              >
                {stat.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by ID, Customer or Event..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={statusFilter}
                onValueChange={setStatusFilter}
              >
                <SelectTrigger className="w-[160px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    All Status
                  </SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">
                    Overdue
                  </SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Invoice List ({filteredInvoices.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    ID
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Customer
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Event Date
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Total (₹)
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Pending (₹)
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-border/50 hover:bg-accent/50 transition-colors"
                  >
                    <td className="py-4 px-4 text-sm font-medium text-indigo-600">
                      #{invoice.id}
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="text-sm font-medium">
                          {invoice.customerName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {invoice.mobileNumber}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-muted-foreground">
                      {new Date(
                        invoice.eventStartDate,
                      ).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-sm font-medium">
                      ₹
                      {Number(
                        invoice.finalAmount,
                      ).toLocaleString()}
                    </td>
                    <td className="py-4 px-4 text-sm font-medium text-orange-600">
                      ₹
                      {Number(
                        invoice.pendingAmount,
                      ).toLocaleString()}
                    </td>
                    <td className="py-4 px-4">
                      {getStatusBadge(invoice.status)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/invoices/${invoice.id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="View Invoice Details"
                          >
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
                            <DropdownMenuItem>
                              <Edit className="w-4 h-4 mr-2" />{" "}
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => window.print()}
                            >
                              <Download className="w-4 h-4 mr-2" />{" "}
                              PDF
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="w-4 h-4 mr-2" />{" "}
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredInvoices.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No invoices found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}