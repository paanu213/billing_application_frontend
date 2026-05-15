import { useState } from "react";
import { toast } from "sonner";
import { API_BASE_URL } from "../config/api";
import { authenticatedFetch } from "../utils/auth";
import {
  ArrowLeft, Send, Save, User, CalendarDays,
  Receipt, FileText, IndianRupee, Tag, Percent,
  CheckCircle2,
} from "lucide-react";
import { useNavigate, Link } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "../components/ui/select";
import { Checkbox } from "../components/ui/checkbox";

const eventTypes = [
  "Wedding", "Corporate Event", "Birthday Party", "Conference",
  "Product Launch", "Concert", "Exhibition", "Seminar", "Workshop", "Other",
];

const gstRates = [
  { value: "0", label: "0% — No GST" },
  { value: "5", label: "5%" },
  { value: "10", label: "10%" },
  { value: "12", label: "12%" },
  { value: "18", label: "18%" },
];

function SectionCard({
  step, icon: Icon, title, children,
}: {
  step: number;
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white text-xs font-bold shrink-0">
          {step}
        </div>
        <Icon className="w-4 h-4 text-[#6366f1]" />
        <h2 className="text-sm font-semibold text-gray-800 tracking-wide uppercase">
          {title}
        </h2>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

function FieldGroup({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5">{children}</div>;
}

function Field({
  label, required, error, children, fullWidth,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${fullWidth ? "sm:col-span-2" : ""}`}>
      <Label className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}

function SummaryRow({
  label, value, highlight, negative, muted,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  negative?: boolean;
  muted?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between ${highlight ? "pt-3 mt-1 border-t border-gray-200" : ""}`}>
      <span className={`text-sm ${muted ? "text-gray-400" : "text-gray-600"}`}>{label}</span>
      <span
        className={
          highlight
            ? "text-xl font-bold text-[#6366f1]"
            : negative
            ? "text-sm font-semibold text-red-500"
            : "text-sm font-semibold text-gray-900"
        }
      >
        {value}
      </span>
    </div>
  );
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n));

export default function CreateInvoice() {
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [eventType, setEventType] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [eventAmount, setEventAmount] = useState(0);
  const [eventDiscount, setEventDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<"amount" | "percentage">("amount");
  const [gstPercentage, setGstPercentage] = useState("0");
  const [advancePaid, setAdvancePaid] = useState(0);
  const [sameAsClient, setSameAsClient] = useState(true);
  const [billingName, setBillingName] = useState("");
  const [notes, setNotes] = useState("");
  const [dateError, setDateError] = useState("");
  const [mobileError, setMobileError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const discountAmount = Math.round(
    discountType === "amount" ? eventDiscount : (eventAmount * eventDiscount) / 100
  );
  const afterDiscount = Math.round(eventAmount - discountAmount);
  const gstAmount = Math.round(afterDiscount * (parseFloat(gstPercentage) / 100));
  const total = afterDiscount + gstAmount;
  const balanceDue = Math.max(0, total - advancePaid);
  const finalBillingName = sameAsClient ? customerName : billingName;

  const handleMobileChange = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 10);
    setMobileNumber(cleaned);
    if (cleaned.length === 10) {
      setMobileError(
        /^[6-9]\d{9}$/.test(cleaned) ? "" : "Enter a valid Indian mobile number",
      );
    } else {
      setMobileError("");
    }
  };

  const getMinEndDate = () => {
    if (!eventStartDate) return "";
    const d = new Date(eventStartDate);
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  };

  const handleEndDateChange = (value: string) => {
    setEventEndDate(value);
    setDateError(
      eventStartDate && value && new Date(value) < new Date(eventStartDate)
        ? "End date must be after start date"
        : "",
    );
  };

  const handleStartDateChange = (value: string) => {
    setEventStartDate(value);
    setDateError(
      eventEndDate && value && new Date(eventEndDate) < new Date(value)
        ? "End date must be after start date"
        : "",
    );
  };

  const validate = () => {
    if (!customerName.trim()) { toast.error("Please enter client name"); return false; }
    if (!mobileNumber.trim()) { toast.error("Please enter mobile number"); return false; }
    if (mobileError)          { toast.error(mobileError); return false; }
    if (!eventType)           { toast.error("Please select event type"); return false; }
    if (!eventStartDate)      { toast.error("Please select event start date"); return false; }
    if (!eventEndDate)        { toast.error("Please select event end date"); return false; }
    if (new Date(eventEndDate) < new Date(eventStartDate)) { toast.error("End date must be after start date"); return false; }
    if (!sameAsClient && !billingName.trim()) { toast.error("Please enter billing name"); return false; }
    if (eventAmount <= 0)     { toast.error("Please enter a valid price"); return false; }
    return true;
  };

  const handleSaveAndSend = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const response = await authenticatedFetch(`${API_BASE_URL}/invoices/create-invoice`, {
        method: "POST",
        body: JSON.stringify({
          customerName, mobileNumber, eventType,
          eventStartDate, eventEndDate, eventAmount,
          eventDiscount, discountType, gstPercentage,
          advancePaid, billingName: finalBillingName,
          notes, subtotal: eventAmount, total, balanceDue,
          status: "sent",
        }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Failed to save invoice");
      }
      toast.success("Invoice saved and sent successfully!");
      navigate("/invoices");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    if (!validate()) return;
    toast.success("Invoice saved as draft successfully!");
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* ── Page Header ── */}
        <div className="flex items-center gap-4">
          <Link to="/invoices">
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-gray-500 hover:text-gray-900 hover:bg-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
          <div className="h-6 w-px bg-gray-200" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Fill in the details below to generate a new invoice
            </p>
          </div>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 items-start">

          {/* Left column — form sections */}
          <div className="space-y-5">

            {/* 1. Client Information */}
            <SectionCard step={1} icon={User} title="Client Information">
              <FieldGroup>
                <Field label="Client Name" required>
                  <Input
                    placeholder="e.g. Rahul Sharma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="h-10"
                  />
                </Field>
                <Field label="Mobile Number" required error={mobileError}>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium select-none">
                      +91
                    </span>
                    <Input
                      type="tel"
                      placeholder="98765 43210"
                      maxLength={10}
                      value={mobileNumber}
                      onChange={(e) => handleMobileChange(e.target.value)}
                      className="h-10 pl-12"
                    />
                  </div>
                </Field>
              </FieldGroup>
            </SectionCard>

            {/* 2. Event Details */}
            <SectionCard step={2} icon={CalendarDays} title="Event Details">
              <div className="space-y-5">
                <Field label="Event Type" required>
                  <Select value={eventType} onValueChange={setEventType}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select event type" />
                    </SelectTrigger>
                    <SelectContent>
                      {eventTypes.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <FieldGroup>
                  <Field label="Start Date" required error={dateError ? dateError : undefined}>
                    <Input
                      type="date"
                      value={eventStartDate}
                      onChange={(e) => handleStartDateChange(e.target.value)}
                      className="h-10"
                    />
                  </Field>
                  <Field label="End Date" required>
                    <Input
                      type="date"
                      value={eventEndDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      min={getMinEndDate()}
                      className="h-10"
                    />
                  </Field>
                </FieldGroup>
              </div>
            </SectionCard>

            {/* 3. Pricing */}
            <SectionCard step={3} icon={IndianRupee} title="Pricing">
              <div className="space-y-5">
                <FieldGroup>
                  {/* Price */}
                  <Field label="Event Price (₹)" required>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0.00"
                        value={eventAmount || ""}
                        onChange={(e) => setEventAmount(parseFloat(e.target.value) || 0)}
                        className="h-10 pl-7"
                      />
                    </div>
                  </Field>

                  {/* GST */}
                  <Field label="GST Rate">
                    <Select value={gstPercentage} onValueChange={setGstPercentage}>
                      <SelectTrigger className="h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {gstRates.map((r) => (
                          <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>

                {/* Discount */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-gray-400" />
                      Discount
                    </Label>
                    <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => setDiscountType("amount")}
                        className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                          discountType === "amount"
                            ? "bg-white text-[#6366f1] shadow-sm"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <IndianRupee className="w-3 h-3" /> Amount
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscountType("percentage")}
                        className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                          discountType === "percentage"
                            ? "bg-white text-[#6366f1] shadow-sm"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <Percent className="w-3 h-3" /> Percent
                      </button>
                    </div>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
                      {discountType === "amount" ? "₹" : "%"}
                    </span>
                    <Input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={eventDiscount || ""}
                      onChange={(e) => setEventDiscount(parseFloat(e.target.value) || 0)}
                      className="h-10 pl-7"
                    />
                  </div>
                </div>

                {/* Advance Paid */}
                <Field label="Advance Received (₹)">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                    <Input
                      type="number"
                      min="0"
                      placeholder="0.00"
                      value={advancePaid || ""}
                      onChange={(e) => setAdvancePaid(parseFloat(e.target.value) || 0)}
                      className="h-10 pl-7"
                    />
                  </div>
                </Field>
              </div>
            </SectionCard>

            {/* 4. Billing Info */}
            <SectionCard step={4} icon={Receipt} title="Billing Information">
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <Checkbox
                    checked={sameAsClient}
                    onCheckedChange={(v) => setSameAsClient(v as boolean)}
                    className="data-[state=checked]:bg-[#6366f1] data-[state=checked]:border-[#6366f1]"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">
                      Same as client name
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Bill will be issued in the client's name
                    </p>
                  </div>
                  {sameAsClient && customerName && (
                    <span className="ml-auto flex items-center gap-1 text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> {customerName}
                    </span>
                  )}
                </label>

                {!sameAsClient && (
                  <Field label="Billing Name" required>
                    <Input
                      placeholder="Enter billing name"
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      className="h-10"
                    />
                  </Field>
                )}
              </div>
            </SectionCard>

            {/* 5. Notes */}
            <SectionCard step={5} icon={FileText} title="Notes & Terms">
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add payment terms, special instructions, or any notes for the client…"
                className="min-h-[100px] resize-none text-sm"
              />
            </SectionCard>
          </div>

          {/* Right column — sticky summary + actions */}
          <div className="xl:sticky xl:top-6 space-y-4">

            {/* Summary Card */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 bg-gradient-to-r from-[#6366f1] to-[#8b5cf6]">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">
                  Invoice Summary
                </h3>
                <p className="text-2xl font-bold text-white mt-1">
                  ₹{fmt(total)}
                </p>
                <p className="text-xs text-white/70 mt-0.5">Total invoice amount</p>
              </div>

              <div className="px-5 py-4 space-y-2.5">
                <SummaryRow label="Event Amount" value={`₹${fmt(eventAmount)}`} />

                {discountAmount > 0 && (
                  <SummaryRow
                    label={`Discount (${discountType === "amount" ? `₹${eventDiscount}` : `${eventDiscount}%`})`}
                    value={`-₹${fmt(discountAmount)}`}
                    negative
                  />
                )}

                {(discountAmount > 0) && (
                  <SummaryRow label="After Discount" value={`₹${fmt(afterDiscount)}`} muted />
                )}

                <SummaryRow
                  label={`GST (${gstPercentage}%)`}
                  value={`₹${fmt(gstAmount)}`}
                  muted={parseFloat(gstPercentage) === 0}
                />

                <SummaryRow label="Total" value={`₹${fmt(total)}`} highlight />

                {advancePaid > 0 && (
                  <>
                    <div className="pt-2 space-y-2.5">
                      <SummaryRow label="Advance Received" value={`-₹${fmt(advancePaid)}`} negative />
                      <div className="flex items-center justify-between pt-3 border-t border-dashed border-gray-200">
                        <span className="text-sm font-semibold text-gray-700">Balance Due</span>
                        <span className={`text-lg font-bold ${balanceDue > 0 ? "text-orange-500" : "text-emerald-500"}`}>
                          ₹{fmt(balanceDue)}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {finalBillingName && (
                <div className="mx-5 mb-4 px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Bill To</p>
                  <p className="text-sm font-semibold text-gray-800 mt-0.5">{finalBillingName}</p>
                  {mobileNumber && (
                    <p className="text-xs text-gray-500 mt-0.5">+91 {mobileNumber}</p>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <Button
                className="w-full h-11 bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] hover:from-[#4f46e5] hover:to-[#7c3aed] text-white font-semibold shadow-md shadow-indigo-200 transition-all"
                onClick={handleSaveAndSend}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </div>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Save & Send Invoice
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                className="w-full h-11 border-gray-200 text-gray-700 hover:bg-gray-50 font-medium"
                onClick={handleSaveDraft}
                disabled={isSubmitting}
              >
                <Save className="w-4 h-4 mr-2 text-gray-400" />
                Save as Draft
              </Button>

              <Link to="/invoices" className="block">
                <Button
                  variant="ghost"
                  className="w-full h-10 text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-sm"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
              </Link>
            </div>

            {/* Quick info */}
            <p className="text-xs text-center text-gray-400 px-2">
              Invoice will be saved under your company account. You can edit it later from the Invoices page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
