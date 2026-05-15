import { forwardRef } from "react";

interface Payment {
  id: number;
  amount: number;
  paymentDate: string;
}

interface InvoiceTemplateProps {
  invoice: any;
}

const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(Number(n)));

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const InvoiceTemplate = forwardRef<HTMLDivElement, InvoiceTemplateProps>(
  ({ invoice }, ref) => {
    const companyName = invoice.Company?.companyName || "Your Company";
    const totalPaid =
      Math.round(Number(invoice.advancePaid)) +
      (invoice.additionalPayments || []).reduce(
        (s: number, p: Payment) => s + Math.round(Number(p.amount)),
        0,
      );

    return (
      <div
        ref={ref}
        style={{
          width: "794px",
          minHeight: "1123px",
          background: "#ffffff",
          fontFamily: "'Segoe UI', Arial, sans-serif",
          color: "#1a1a2e",
          padding: "0",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            padding: "40px 48px 32px",
            color: "#ffffff",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: "28px", fontWeight: "800", letterSpacing: "-0.5px" }}>
                {companyName}
              </div>
              <div style={{ fontSize: "13px", marginTop: "4px", opacity: 0.8 }}>
                Professional Billing & Invoice Management
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "32px", fontWeight: "800", letterSpacing: "-1px" }}>
                INVOICE
              </div>
              <div style={{ fontSize: "15px", marginTop: "4px", opacity: 0.9, fontWeight: "600" }}>
                #{String(invoice.id).padStart(4, "0")}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "28px",
              paddingTop: "20px",
              borderTop: "1px solid rgba(255,255,255,0.3)",
            }}
          >
            <div>
              <div style={{ fontSize: "11px", opacity: 0.7, textTransform: "uppercase", letterSpacing: "1px" }}>
                Issue Date
              </div>
              <div style={{ fontSize: "14px", fontWeight: "600", marginTop: "2px" }}>
                {fmtDate(invoice.createdAt)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: "11px", opacity: 0.7, textTransform: "uppercase", letterSpacing: "1px" }}>
                Status
              </div>
              <div
                style={{
                  marginTop: "4px",
                  display: "inline-block",
                  background:
                    invoice.status === "paid"
                      ? "rgba(34,197,94,0.9)"
                      : "rgba(249,115,22,0.9)",
                  color: "#fff",
                  fontSize: "11px",
                  fontWeight: "700",
                  padding: "3px 12px",
                  borderRadius: "20px",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                }}
              >
                {invoice.status}
              </div>
            </div>
          </div>
        </div>

        {/* Bill To + Event */}
        <div
          style={{
            display: "flex",
            gap: "0",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <div style={{ flex: 1, padding: "28px 48px", borderRight: "1px solid #e5e7eb" }}>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "1.2px",
                color: "#6366f1",
                marginBottom: "10px",
              }}
            >
              Bill To
            </div>
            <div style={{ fontSize: "18px", fontWeight: "700", color: "#111827" }}>
              {invoice.Customer?.customerName || "—"}
            </div>
            <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>
              📞 {invoice.Customer?.mobileNumber || "—"}
            </div>
          </div>

          <div style={{ flex: 1, padding: "28px 48px" }}>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "1.2px",
                color: "#6366f1",
                marginBottom: "10px",
              }}
            >
              Event Details
            </div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: "#111827" }}>
              {invoice.eventType}
            </div>
            <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>
              {fmtDate(invoice.eventStartDate)} – {fmtDate(invoice.eventEndDate)}
            </div>
          </div>
        </div>

        {/* Billing Breakdown */}
        <div style={{ padding: "32px 48px" }}>
          <div
            style={{
              fontSize: "11px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "1.2px",
              color: "#6366f1",
              marginBottom: "16px",
            }}
          >
            Billing Breakdown
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                <th
                  style={{
                    padding: "10px 16px",
                    textAlign: "left",
                    fontSize: "11px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    color: "#6b7280",
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Description
                </th>
                <th
                  style={{
                    padding: "10px 16px",
                    textAlign: "right",
                    fontSize: "11px",
                    fontWeight: "700",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                    color: "#6b7280",
                    borderBottom: "2px solid #e5e7eb",
                  }}
                >
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: "12px 16px", fontSize: "14px", borderBottom: "1px solid #f3f4f6" }}>
                  Event Base Amount
                </td>
                <td
                  style={{
                    padding: "12px 16px",
                    textAlign: "right",
                    fontSize: "14px",
                    fontWeight: "600",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  {fmt(invoice.eventAmount)}
                </td>
              </tr>
              {Number(invoice.eventDiscount) > 0 && (
                <tr>
                  <td style={{ padding: "12px 16px", fontSize: "14px", color: "#ef4444", borderBottom: "1px solid #f3f4f6" }}>
                    Discount
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      textAlign: "right",
                      fontSize: "14px",
                      fontWeight: "600",
                      color: "#ef4444",
                      borderBottom: "1px solid #f3f4f6",
                    }}
                  >
                    −{fmt(invoice.eventDiscount)}
                  </td>
                </tr>
              )}
              <tr>
                <td style={{ padding: "12px 16px", fontSize: "14px", borderBottom: "1px solid #f3f4f6" }}>
                  Taxable Amount
                </td>
                <td
                  style={{
                    padding: "12px 16px",
                    textAlign: "right",
                    fontSize: "14px",
                    fontWeight: "600",
                    borderBottom: "1px solid #f3f4f6",
                  }}
                >
                  {fmt(invoice.billAmount)}
                </td>
              </tr>
              {Number(invoice.gstAmount) > 0 && (
                <tr>
                  <td style={{ padding: "12px 16px", fontSize: "14px", borderBottom: "1px solid #f3f4f6" }}>
                    GST ({invoice.gstPercentage}%)
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      textAlign: "right",
                      fontSize: "14px",
                      fontWeight: "600",
                      borderBottom: "1px solid #f3f4f6",
                    }}
                  >
                    {fmt(invoice.gstAmount)}
                  </td>
                </tr>
              )}
              <tr style={{ background: "#f5f3ff" }}>
                <td
                  style={{
                    padding: "14px 16px",
                    fontSize: "15px",
                    fontWeight: "800",
                    color: "#6366f1",
                  }}
                >
                  Grand Total
                </td>
                <td
                  style={{
                    padding: "14px 16px",
                    textAlign: "right",
                    fontSize: "15px",
                    fontWeight: "800",
                    color: "#6366f1",
                  }}
                >
                  {fmt(invoice.finalAmount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Payment Summary */}
        <div
          style={{
            margin: "0 48px",
            padding: "24px",
            background: "#f9fafb",
            borderRadius: "12px",
            border: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "1.2px",
              color: "#6366f1",
              marginBottom: "16px",
            }}
          >
            Payment Summary
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {Number(invoice.advancePaid) > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                <span style={{ color: "#6b7280" }}>
                  Advance Paid ({fmtDate(invoice.createdAt)})
                </span>
                <span style={{ fontWeight: "600", color: "#16a34a" }}>
                  +{fmt(invoice.advancePaid)}
                </span>
              </div>
            )}

            {(invoice.additionalPayments || []).map((p: Payment) => (
              <div
                key={p.id}
                style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}
              >
                <span style={{ color: "#6b7280" }}>
                  Payment received ({fmtDate(p.paymentDate)})
                </span>
                <span style={{ fontWeight: "600", color: "#16a34a" }}>
                  +{fmt(p.amount)}
                </span>
              </div>
            ))}

            <div
              style={{
                borderTop: "1px solid #d1d5db",
                marginTop: "8px",
                paddingTop: "10px",
                display: "flex",
                justifyContent: "space-between",
                fontSize: "14px",
                fontWeight: "700",
              }}
            >
              <span>Total Paid</span>
              <span style={{ color: "#16a34a" }}>{fmt(totalPaid)}</span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "15px",
                fontWeight: "800",
              }}
            >
              <span style={{ color: invoice.pendingAmount <= 0 ? "#16a34a" : "#f97316" }}>
                {invoice.pendingAmount <= 0 ? "Fully Paid ✓" : "Balance Due"}
              </span>
              <span style={{ color: invoice.pendingAmount <= 0 ? "#16a34a" : "#f97316" }}>
                {invoice.pendingAmount <= 0 ? fmt(0) : fmt(invoice.pendingAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            margin: "32px 48px 0",
            paddingTop: "20px",
            borderTop: "1px solid #e5e7eb",
            textAlign: "center",
            fontSize: "12px",
            color: "#9ca3af",
          }}
        >
          Thank you for your business! · {companyName}
        </div>
      </div>
    );
  },
);

InvoiceTemplate.displayName = "InvoiceTemplate";
export default InvoiceTemplate;
