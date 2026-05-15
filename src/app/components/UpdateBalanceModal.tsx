import { useState } from "react";
import { X, CreditCard } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { API_BASE_URL } from "../config/api";
import { authenticatedFetch } from "../utils/auth";

interface Props {
  invoice: {
    id: number | string;
    customerName?: string;
    Customer?: { customerName?: string };
    finalAmount: number | string;
    pendingAmount: number | string;
    eventType?: string;
  };
  onClose: () => void;
  onSuccess: () => void;
}

export default function UpdateBalanceModal({ invoice, onClose, onSuccess }: Props) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const customerName =
    invoice.customerName ||
    invoice.Customer?.customerName ||
    "Customer";

  const pending = Math.round(Number(invoice.pendingAmount));
  const total   = Math.round(Number(invoice.finalAmount));

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  const handleSubmit = async () => {
    const val = Number(amount);
    if (!amount || val <= 0) { setError("Enter a valid amount."); return; }
    if (val > pending)       { setError(`Amount cannot exceed pending balance of ${fmt(pending)}.`); return; }

    setLoading(true);
    setError("");
    try {
      const res = await authenticatedFetch(
        `${API_BASE_URL}/invoices/update-payment/${invoice.id}`,
        {
          method: "POST",
          body: JSON.stringify({ amount: val, paymentDate: new Date() }),
        },
      );
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update balance");
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-background rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">Update Balance</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invoice Summary */}
        <div className="px-6 py-4 bg-muted/30 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Invoice #</span>
            <span className="font-semibold">{String(invoice.id).padStart(4, "0")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Customer</span>
            <span className="font-semibold">{customerName}</span>
          </div>
          {invoice.eventType && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Event</span>
              <span className="font-semibold">{invoice.eventType}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Amount</span>
            <span className="font-semibold">{fmt(total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Pending Balance</span>
            <span className="font-bold text-orange-500">{fmt(pending)}</span>
          </div>
        </div>

        {/* Input */}
        <div className="px-6 py-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold">Amount Received (₹)</label>
            <Input
              type="number"
              placeholder={`Max: ${fmt(pending)}`}
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setError(""); }}
              className="h-12 text-lg"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSubmit} disabled={loading || pending <= 0}>
              {loading ? "Updating…" : "Update Balance"}
            </Button>
          </div>

          {pending <= 0 && (
            <p className="text-center text-sm text-emerald-600 font-medium">This invoice is fully paid.</p>
          )}
        </div>
      </div>
    </div>
  );
}
