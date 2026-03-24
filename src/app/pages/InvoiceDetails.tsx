import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import {
  ArrowLeft,
  Download,
  User,
  Calendar,
  Receipt,
  CreditCard,
  Phone,
  Clock,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { Separator } from "../components/ui/separator";

export default function InvoiceDetails() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentAmount, setPaymentAmount] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("authToken");
      try {
        const res = await fetch(
          `http://localhost:5000/invoices/invoice/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await res.json();
        setInvoice(data);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  // formate date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const handleAddPayment = async () => {
    if (!paymentAmount || Number(paymentAmount) <= 0)
      return alert("Enter valid amount");

    const token = localStorage.getItem("authToken");

    try {
      const res = await fetch(
        `http://localhost:5000/invoices/update-payment/${invoice.id}`,
        {
          method: "POST", // Or PUT, depending on your route definition
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: paymentAmount,
            paymentDate: new Date(), // Current date
            notes: "Partial payment from web portal",
          }),
        },
      );

      if (res.ok) {
        alert("Balance updated successfully!");
        window.location.reload(); // Refresh to show new balance and history
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update payment");
      }
    } catch (err) {
      console.error("Payment error:", err);
    }
  };

  if (loading)
    return (
      <div className="p-10 text-center animate-pulse">
        Loading Invoice Details...
      </div>
    );
  if (!invoice)
    return (
      <div className="p-10 text-center">Invoice not found.</div>
    );

  return (
    <div className="space-y-8 max-w-6xl mx-auto p-4 md:p-8">
      {/* Top Navigation & Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link to="/invoices">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Invoice #{invoice.id}
            </h1>
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              Created on{" "}
              {new Date(invoice.createdAt).toLocaleDateString(
                "en-IN",
                { dateStyle: "long" },
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge
            className={`px-4 py-1 text-sm font-semibold rounded-full ${
              invoice.status === "paid"
                ? "bg-green-500 hover:bg-green-600"
                : "bg-orange-500 hover:bg-orange-600"
            }`}
          >
            {invoice.status.toUpperCase()}
          </Badge>
          <Button variant="secondary" size="sm">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Section */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <User className="w-4 h-4" /> CUSTOMER DETAILS
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold">
                  {invoice.Customer?.customerName || "N/A"}
                </p>
                <p className="text-muted-foreground flex items-center gap-2 mt-1">
                  <Phone className="w-3 h-3" />{" "}
                  {invoice.Customer?.mobileNumber ||
                    "No Number"}
                </p>
              </CardContent>
            </Card>

            {/* Event Section */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> EVENT
                  OVERVIEW
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold">
                  {invoice.eventType}
                </p>
                <p className="text-muted-foreground flex items-center gap-2 mt-1">
                  <Clock className="w-3 h-3" />
                  {new Date(
                    invoice.eventStartDate,
                  ).toLocaleDateString()}{" "}
                  -{" "}
                  {new Date(
                    invoice.eventEndDate,
                  ).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Pricing Table (Hierarchy Fix) */}
          <Card className="shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30">
              <CardTitle className="text-md flex items-center gap-2">
                <Receipt className="w-5 h-5" /> Billing Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span>Event Base Amount</span>
                  <span className="font-medium">
                    {formatCurrency(invoice.eventAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-red-500">
                  <span>Discount Applied</span>
                  <span className="font-medium">
                    -{formatCurrency(invoice.eventDiscount)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span>Taxable Amount (Bill Amount)</span>
                  <span className="font-medium">
                    {formatCurrency(invoice.billAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>GST ({invoice.gstPercentage}%)</span>
                  <span className="font-medium">
                    {formatCurrency(invoice.gstAmount)}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Grand Total</span>
                  <span className="text-primary">
                    {formatCurrency(invoice.finalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Action Sidebar */}
        <div className="space-y-6">
          <Card className="border-2 border-primary/20 shadow-lg">
            <CardHeader className="bg-primary/5 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />{" "}
                Payment Summary
              </CardTitle>
            </CardHeader>
            {/* Replace the interior of your Payment Sidebar CardContent with this */}
            <CardContent className="pt-6 space-y-6">
              <div className="text-center p-4 bg-muted/20 rounded-xl">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-bold">
                  Remaining Balance
                </p>
                <div className="text-3xl font-black text-primary mt-1">
                  {formatCurrency(invoice.pendingAmount)}
                </div>
              </div>

              {/* --- NEW: TRANSACTION HISTORY TIMELINE --- */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase text-muted-foreground tracking-widest">
                  Transaction History
                </h3>
                <div className="space-y-4 border-l-2 border-muted ml-2 pl-4">
                  {/* 1. Static row for the Advance (from the Invoice table) */}
                  <div className="relative">
                    <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-green-500 border-4 border-background" />
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-bold">
                          Advance Paid
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(invoice.createdAt)}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-green-600">
                        +{formatCurrency(invoice.advancePaid)}
                      </span>
                    </div>
                  </div>

                  {/* 2. Dynamic rows for Additional Payments (from the Payments table) */}
                  {invoice.additionalPayments?.map(
                    (payment: any) => (
                      <div
                        key={payment.id}
                        className="relative"
                      >
                        <div className="absolute -left-[25px] top-1 w-4 h-4 rounded-full bg-primary border-4 border-background" />
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-bold">
                              Partial Payment
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(payment.paymentDate)}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-primary">
                            +{formatCurrency(payment.amount)}
                          </span>
                        </div>
                      </div>
                    ),
                  )}

                  {/* If no additional payments yet */}
                  {(!invoice.additionalPayments ||
                    invoice.additionalPayments.length ===
                      0) && (
                    <p className="text-xs text-muted-foreground italic">
                      No additional payments recorded.
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground">
                    Record New Payment
                  </label>
                  <Input
                    type="number"
                    placeholder="Enter amount (₹)"
                    value={paymentAmount}
                    onChange={(e) =>
                      setPaymentAmount(e.target.value)
                    }
                    className="h-12 text-lg"
                  />
                </div>
                <Button
                  className="w-full h-12 text-md font-bold shadow-lg"
                  onClick={handleAddPayment}
                  disabled={Number(invoice.pendingAmount) <= 0}
                >
                  {Number(invoice.pendingAmount) <= 0
                    ? "Fully Paid"
                    : "Update Balance"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}