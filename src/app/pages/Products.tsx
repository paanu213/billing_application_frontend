import { Package } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Link } from 'react-router';

export default function Products() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Products & Services</h1>
        <p className="text-muted-foreground mt-1">
          Manage your catalog of products and services
        </p>
      </div>

      <Card>
        <CardContent className="py-20 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#6366f1]/10 mb-4">
            <Package className="w-8 h-8 text-[#6366f1]" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Products &amp; Services — Coming Soon
          </h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
            This section will let you manage a reusable catalog of your products and services.
            For now, event details are added directly when creating an invoice.
          </p>
          <Link to="/invoices/create">
            <Button className="bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] text-white">
              Create an Invoice
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
