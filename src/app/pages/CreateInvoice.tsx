import { useState } from "react";
import { ArrowLeft, Save, Send } from "lucide-react";
import { useNavigate } from "react-router";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Checkbox } from "../components/ui/checkbox";
import { Link } from "react-router";

const eventTypes = [
  "Wedding",
  "Corporate Event",
  "Birthday Party",
  "Conference",
  "Product Launch",
  "Concert",
  "Exhibition",
  "Seminar",
  "Workshop",
  "Other",
];

const gstRates = [
  { value: "0", label: "0%" },
  { value: "5", label: "5%" },
  { value: "10", label: "10%" },
  { value: "12", label: "12%" },
  { value: "18", label: "18%" },
];

export default function CreateInvoice() {
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [eventType, setEventType] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [eventAmount, setEventAmount] = useState(0);
  const [eventDiscount, setEventDiscount] = useState(0);
  const [discountType, setDiscountType] = useState<
    "amount" | "percentage"
  >("amount");
  const [gstPercentage, setGstPercentage] = useState("0");
  const [advancePaid, setAdvancePaid] = useState(0);
  const [sameAsClient, setSameAsClient] = useState(true);
  const [billingName, setBillingName] = useState("");
  const [notes, setNotes] = useState("");
  const [dateError, setDateError] = useState("");
  const [mobileError, setMobileError] = useState("");

  const subtotal = eventAmount;
  const discountAmount =
    discountType === "amount"
      ? eventDiscount
      : (subtotal * eventDiscount) / 100;
  const afterDiscount = subtotal - discountAmount;
  const gstAmount =
    (afterDiscount * parseFloat(gstPercentage)) / 100;
  const total = afterDiscount + gstAmount;
  const balanceDue = total - advancePaid;

  const finalBillingName = sameAsClient
    ? customerName
    : billingName;

  // Validate Indian mobile number
  const handleMobileChange = (value: string) => {
    // Remove all non-numeric characters
    const cleaned = value.replace(/\D/g, "");

    // Format: +91 followed by 10 digits
    if (cleaned.length <= 10) {
      setMobileNumber(cleaned);
      if (
        cleaned.length === 10 &&
        /^[6-9]\d{9}$/.test(cleaned)
      ) {
        setMobileError("");
      } else if (cleaned.length === 10) {
        setMobileError(
          "Please enter a valid Indian mobile number",
        );
      }
    }
  };

  // Get minimum date for event end date
  const getMinEndDate = () => {
    if (eventStartDate) {
      const startDate = new Date(eventStartDate);
      startDate.setDate(startDate.getDate() + 1);
      return startDate.toISOString().split("T")[0];
    }
    return "";
  };

  // Validate end date is after start date
  const handleEndDateChange = (value: string) => {
    setEventEndDate(value);
    if (
      eventStartDate &&
      value &&
      new Date(value) < new Date(eventStartDate)
    ) {
      setDateError("Event end date must be after start date");
    } else {
      setDateError("");
    }
  };

  const handleStartDateChange = (value: string) => {
    setEventStartDate(value);
    if (
      eventEndDate &&
      value &&
      new Date(eventEndDate) < new Date(value)
    ) {
      setDateError("Event end date must be after start date");
    } else {
      setDateError("");
    }
  };

  const validateForm = () => {
    if (!customerName.trim()) {
      alert("Please enter client name");
      return false;
    }
    if (!mobileNumber.trim()) {
      alert("Please enter mobile number");
      return false;
    }
    if (!eventType) {
      alert("Please select event type");
      return false;
    }
    if (!eventStartDate) {
      alert("Please select event start date");
      return false;
    }
    if (!eventEndDate) {
      alert("Please select event end date");
      return false;
    }
    if (new Date(eventEndDate) < new Date(eventStartDate)) {
      alert("Event end date must be after start date");
      return false;
    }
    if (!sameAsClient && !billingName.trim()) {
      alert("Please enter billing name");
      return false;
    }
    if (eventAmount <= 0) {
      alert("Please enter a valid price");
      return false;
    }
    return true;
  };

  const handleSaveAndSend = async () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      alert("Please login to proceed"); // Throwing an error stops execution, but alert notifies user
      navigate("/login");
      return; // Stop the function here
    }

    if (!validateForm()) return;

    // Assuming 'formData' is your state variable.
    // Note: 'FormData' (capitalized) is a built-in browser Class, avoid using it as a variable name.
    const invoiceData = {
      customerName,
      mobileNumber,
      eventType,
      eventStartDate,
      eventEndDate,
      eventAmount,
      eventDiscount,
      discountType,
      gstPercentage,
      advancePaid,
      billingName: finalBillingName, // Use the computed billing name
      notes,
      subtotal,
      total,
      balanceDue,
      status: "sent",
    };

    try {
      const response = await fetch(
        "http://localhost:5000/invoices/create-invoice",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // FIX: Use backticks (`) for template literals, not double quotes (")
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(invoiceData),
        },
      );

      // FIX: Check for response.ok (status 200-299)
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to save invoice",
        );
      }

      // Success logic should stay inside the try block
      alert("Invoice saved and sent successfully!");
      navigate("/invoices");
    } catch (error) {
      console.error("Error while saving invoice:", error);
      alert(error.message); // Show the specific error to the user
    }
  };

  const handleSaveDraft = () => {
    if (!validateForm()) return;

    // In a real app, this would save to backend/database
    console.log("Saving invoice with status: draft");
    alert("Invoice saved as draft successfully!");
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/invoices">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">
            Create Invoice
          </h1>
          <p className="text-gray-500 mt-1">
            Fill in the details to create a new invoice
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Client Information */}
          <Card>
            <CardHeader>
              <CardTitle>Client Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client-name">
                    Client Name{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="client-name"
                    placeholder="Enter client name"
                    value={customerName}
                    onChange={(e) =>
                      setCustomerName(e.target.value)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mobile-number">
                    Mobile Number{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="mobile-number"
                    type="tel"
                    placeholder="9876543210"
                    maxLength={10}
                    value={mobileNumber}
                    onChange={(e) =>
                      handleMobileChange(e.target.value)
                    }
                  />
                  {mobileError && (
                    <p className="text-red-500 text-sm">
                      {mobileError}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Event Details */}
          <Card>
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="event-type">
                  Event Type{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={eventType}
                  onValueChange={setEventType}
                >
                  <SelectTrigger id="event-type">
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="event-start">
                    Event Start Date{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="event-start"
                    type="date"
                    value={eventStartDate}
                    onChange={(e) =>
                      handleStartDateChange(e.target.value)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-end">
                    Event End Date{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="event-end"
                    type="date"
                    value={eventEndDate}
                    onChange={(e) =>
                      handleEndDateChange(e.target.value)
                    }
                    min={getMinEndDate()}
                  />
                </div>
              </div>
              {dateError && (
                <p className="text-red-500 text-sm mt-2">
                  {dateError}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Billing Information */}
          <Card>
            <CardHeader>
              <CardTitle>Billing Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="same-as-client"
                  checked={sameAsClient}
                  onCheckedChange={(checked) =>
                    setSameAsClient(checked as boolean)
                  }
                />
                <Label
                  htmlFor="same-as-client"
                  className="text-sm font-normal cursor-pointer"
                >
                  Billing name same as client name
                </Label>
              </div>
              {!sameAsClient && (
                <div className="space-y-2">
                  <Label htmlFor="billing-name">
                    Billing Name{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="billing-name"
                    placeholder="Enter billing name"
                    value={billingName}
                    onChange={(e) =>
                      setBillingName(e.target.value)
                    }
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Additional Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any additional notes or terms..."
                className="min-h-[120px]"
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Pricing & Summary */}
        <div className="space-y-6">
          {/* Pricing Details */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="price">
                  Price (₹){" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={eventAmount || ""}
                  onChange={(e) =>
                    setEventAmount(
                      parseFloat(e.target.value) || 0,
                    )
                  }
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="discount">Discount</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <button
                      type="button"
                      onClick={() => setDiscountType("amount")}
                      className={
                        discountType === "amount"
                          ? "px-3 py-1 rounded-md transition-colors bg-blue-600 text-white"
                          : "px-3 py-1 rounded-md transition-colors bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }
                    >
                      Amount (₹)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDiscountType("percentage")
                      }
                      className={
                        discountType === "percentage"
                          ? "px-3 py-1 rounded-md transition-colors bg-blue-600 text-white"
                          : "px-3 py-1 rounded-md transition-colors bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }
                    >
                      Percentage (%)
                    </button>
                  </div>
                </div>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={
                    discountType === "amount" ? "0.00" : "0"
                  }
                  value={eventDiscount || ""}
                  onChange={(e) =>
                    setEventDiscount(
                      parseFloat(e.target.value) || 0,
                    )
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gst">
                  GST Rate{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={gstPercentage}
                  onValueChange={setGstPercentage}
                >
                  <SelectTrigger id="gst">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {gstRates.map((rate) => (
                      <SelectItem
                        key={rate.value}
                        value={rate.value}
                      >
                        {rate.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="advance">
                  Advance Amount (₹)
                </Label>
                <Input
                  id="advance"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={advancePaid || ""}
                  onChange={(e) =>
                    setAdvancePaid(
                      parseFloat(e.target.value) || 0,
                    )
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Invoice Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Invoice Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">
                    Subtotal
                  </span>
                  <span className="font-medium text-gray-900">
                    ₹{subtotal.toFixed(2)}
                  </span>
                </div>
                {eventDiscount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">
                      Discount (
                      {discountType === "amount" ? "₹" : ""}
                      {eventDiscount}
                      {discountType === "percentage" ? "%" : ""}
                      )
                    </span>
                    <span className="font-medium text-red-600">
                      -₹{discountAmount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">
                    After Discount
                  </span>
                  <span className="font-medium text-gray-900">
                    ₹{afterDiscount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">
                    GST ({gstPercentage}%)
                  </span>
                  <span className="font-medium text-gray-900">
                    ₹{gstAmount.toFixed(2)}
                  </span>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-900">
                      Total Amount
                    </span>
                    <span className="text-2xl font-semibold text-blue-600">
                      ₹{total.toFixed(2)}
                    </span>
                  </div>
                </div>
                {advancePaid > 0 && (
                  <>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">
                        Advance Paid
                      </span>
                      <span className="font-medium text-green-600">
                        -₹{advancePaid.toFixed(2)}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-900">
                          Balance Due
                        </span>
                        <span className="text-2xl font-semibold text-orange-600">
                          ₹{balanceDue.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {finalBillingName && (
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Bill To:
                  </p>
                  <p className="text-sm font-medium text-gray-900 mt-1">
                    {finalBillingName}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="space-y-2">
            <Button
              className="w-full bg-blue-600 hover:bg-blue-700"
              size="lg"
              onClick={handleSaveAndSend}
            >
              <Send className="w-4 h-4 mr-2" />
              Save & Send Invoice
            </Button>
            <Button
              variant="outline"
              className="w-full"
              size="lg"
              onClick={handleSaveDraft}
            >
              <Save className="w-4 h-4 mr-2" />
              Save as Draft
            </Button>
            <Link to="/invoices" className="block">
              <Button
                variant="ghost"
                className="w-full"
                size="lg"
              >
                Cancel
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}