import { Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Switch } from '../components/ui/switch';
import { Separator } from '../components/ui/separator';

export default function Settings() {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and application preferences
        </p>
      </div>

      {/* Company Information */}
      <Card>
        <CardHeader>
          <CardTitle>Company Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="company-name">Company Name *</Label>
              <Input
                id="company-name"
                placeholder="Your Company Inc."
                defaultValue="InvoicePro Solutions"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-email">Email Address *</Label>
              <Input
                id="company-email"
                type="email"
                placeholder="contact@company.com"
                defaultValue="contact@invoicepro.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-phone">Phone Number</Label>
              <Input
                id="company-phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                defaultValue="+1 (555) 123-4567"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-website">Website</Label>
              <Input
                id="company-website"
                type="url"
                placeholder="https://company.com"
                defaultValue="https://invoicepro.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="company-address">Address</Label>
            <Textarea
              id="company-address"
              placeholder="Enter your company address"
              defaultValue="123 Business Street, Suite 100&#10;San Francisco, CA 94103&#10;United States"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Invoice Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="invoice-prefix">Invoice Number Prefix</Label>
              <Input
                id="invoice-prefix"
                placeholder="INV-"
                defaultValue="INV-"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next-number">Next Invoice Number</Label>
              <Input
                id="next-number"
                type="number"
                placeholder="1"
                defaultValue="2026006"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="default-tax">Default Tax Rate (%)</Label>
              <Input
                id="default-tax"
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="10"
                defaultValue="10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment-terms">Default Payment Terms (Days)</Label>
              <Input
                id="payment-terms"
                type="number"
                min="0"
                placeholder="30"
                defaultValue="30"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="invoice-notes">Default Invoice Notes</Label>
            <Textarea
              id="invoice-notes"
              placeholder="Add default notes that appear on all invoices"
              defaultValue="Thank you for your business!&#10;&#10;Payment is due within 30 days of invoice date."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive email updates about your invoices
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Payment Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Send automatic payment reminders to customers
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Overdue Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when invoices become overdue
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Monthly Reports</Label>
              <p className="text-sm text-muted-foreground">
                Receive monthly summary reports via email
              </p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Currency & Format */}
      <Card>
        <CardHeader>
          <CardTitle>Currency & Format</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                placeholder="INR"
                defaultValue="INR"
                disabled
                className="bg-muted/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date-format">Date Format</Label>
              <Input
                id="date-format"
                placeholder="DD/MM/YYYY"
                defaultValue="DD/MM/YYYY"
                disabled
                className="bg-muted/50"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-4 pb-8">
        <Button variant="outline">Cancel</Button>
        <Button>
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}