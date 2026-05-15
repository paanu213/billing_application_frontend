import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { API_BASE_URL } from "../config/api";
import { authenticatedFetch } from "../utils/auth";
import { useParams, Link } from "react-router";
import {
  ArrowLeft,
  Download,
  Eye,
  User,
  Calendar,
  Receipt,
  CreditCard,
  Phone,
  Clock,
  X,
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
import InvoiceTemplate from "../components/InvoiceTemplate";

export default function InvoiceDetails() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const templateRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!templateRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).jsPDF;
      const canvas = await html2canvas(templateRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "px", format: "a4" });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = (canvas.height * pdfW) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfW, pdfH);
      pdf.save(`Invoice-${String(invoice.id).padStart(4, "0")}.pdf`);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await authenticatedFetch(
          `${API_BASE_URL}/invoices/invoice/${id}`,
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
    if (!paymentAmount || Number(paymentAmount) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    try {
      const res = await authenticatedFetch(
        `${API_BASE_URL}/invoices/update-payment/${invoice.id}`,
        {
          method: "POST",
          body: JSON.stringify({
            amount: paymentAmount,
            paymentDate: new Date(),
            notes: "Partial payment from web portal",
          }),
        },
      );

      if (res.ok) {
        toast.success("Balance updated successfully!");
        window.location.reload();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to update payment");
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
      <div className="flex items-center justify-center min-h-[60vh] p-6">
        <div className="w-full max-w-md text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-amber-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Invoice not found</h2>
            <p className="text-sm text-muted-foreground mt-1">This invoice may have been deleted or the link is invalid.</p>
          </div>
          <Link to="/invoices">
            <Button variant="outline">Back to Invoices</Button>
          </Link>
        </div>
      </div>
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
          <Button variant="outline" size="sm" onClick={() => setShowPreview(true)}>
            <Eye className="w-4 h-4 mr-2" /> View
          </Button>
          <Button size="sm" onClick={handleDownload} disabled={downloading}>
            <Download className="w-4 h-4 mr-2" />
            {downloading ? "Generating…" : "Download PDF"}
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

      {/* Hidden invoice template used for PDF generation */}
      <div style={{ position: "absolute", top: "-9999px", left: "-9999px" }}>
        <InvoiceTemplate ref={templateRef} invoice={invoice} />
      </div>

      {/* Preview Modal */}
      {showPreview && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            zIndex: 50,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "32px 16px",
            overflowY: "auto",
          }}
          onClick={(e) => e.target === e.currentTarget && setShowPreview(false)}
        >
          <div style={{ position: "relative", width: "794px", maxWidth: "100%" }}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-white font-semibold text-lg">
                Invoice #{String(invoice.id).padStart(4, "0")} Preview
              </span>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleDownload} disabled={downloading}>
                  <Download className="w-4 h-4 mr-2" />
                  {downloading ? "Generating…" : "Download PDF"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowPreview(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div style={{ boxShadow: "0 25px 50px rgba(0,0,0,0.5)", borderRadius: "8px", overflow: "hidden" }}>
              <InvoiceTemplate invoice={invoice} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}