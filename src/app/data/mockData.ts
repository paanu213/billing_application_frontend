// Mock data for the billing and invoice application

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  address: string;
  status: 'active' | 'inactive';
  totalInvoiced: number;
  outstanding: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  category: string;
}

export interface InvoiceItem {
  id: string;
  eventType: string;
  eventStartDate: string;
  eventEndDate: string;
  price: number;
  discount: number;
  gstRate: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  mobileNumber: string;
  billingName: string;
  issueDate: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  eventType: string;
  eventStartDate: string;
  eventEndDate: string;
  price: number;
  discount: number;
  discountType: 'amount' | 'percentage';
  discountAmount: number;
  gstRate: number;
  gstAmount: number;
  subtotal: number;
  total: number;
  advance: number;
  balanceDue: number;
  notes?: string;
}

export const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@techcorp.com',
    company: 'TechCorp Solutions',
    phone: '+1 (555) 123-4567',
    address: '123 Business Ave, San Francisco, CA 94103',
    status: 'active',
    totalInvoiced: 45600,
    outstanding: 12400,
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah@designstudio.com',
    company: 'Creative Design Studio',
    phone: '+1 (555) 234-5678',
    address: '456 Creative Blvd, Los Angeles, CA 90001',
    status: 'active',
    totalInvoiced: 32100,
    outstanding: 0,
  },
  {
    id: '3',
    name: 'Michael Chen',
    email: 'mchen@globalenterprises.com',
    company: 'Global Enterprises Inc',
    phone: '+1 (555) 345-6789',
    address: '789 Enterprise Way, New York, NY 10001',
    status: 'active',
    totalInvoiced: 78900,
    outstanding: 28500,
  },
  {
    id: '4',
    name: 'Emily Rodriguez',
    email: 'emily@startuplab.io',
    company: 'StartupLab',
    phone: '+1 (555) 456-7890',
    address: '321 Innovation Dr, Austin, TX 78701',
    status: 'active',
    totalInvoiced: 19200,
    outstanding: 5600,
  },
  {
    id: '5',
    name: 'David Park',
    email: 'dpark@retailgroup.com',
    company: 'Retail Group Co',
    phone: '+1 (555) 567-8901',
    address: '654 Commerce St, Seattle, WA 98101',
    status: 'inactive',
    totalInvoiced: 12300,
    outstanding: 0,
  },
];

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Web Development',
    description: 'Custom website development services',
    price: 150,
    unit: 'hour',
    category: 'Development',
  },
  {
    id: '2',
    name: 'UI/UX Design',
    description: 'User interface and experience design',
    price: 120,
    unit: 'hour',
    category: 'Design',
  },
  {
    id: '3',
    name: 'Mobile App Development',
    description: 'iOS and Android app development',
    price: 175,
    unit: 'hour',
    category: 'Development',
  },
  {
    id: '4',
    name: 'Consulting Services',
    description: 'Technical consulting and advisory',
    price: 200,
    unit: 'hour',
    category: 'Consulting',
  },
  {
    id: '5',
    name: 'Project Management',
    description: 'Project planning and management',
    price: 100,
    unit: 'hour',
    category: 'Management',
  },
  {
    id: '6',
    name: 'SEO Optimization',
    description: 'Search engine optimization services',
    price: 90,
    unit: 'hour',
    category: 'Marketing',
  },
];

export const mockInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2026-001',
    clientName: 'Rajesh Kumar',
    mobileNumber: '9876543210',
    billingName: 'Rajesh Kumar',
    issueDate: '2026-03-01',
    dueDate: '2026-03-31',
    status: 'paid',
    eventType: 'Wedding',
    eventStartDate: '2026-03-15',
    eventEndDate: '2026-03-17',
    price: 250000,
    discount: 10,
    discountType: 'percentage',
    discountAmount: 25000,
    gstRate: 18,
    gstAmount: 40500,
    subtotal: 250000,
    total: 265500,
    advance: 100000,
    balanceDue: 165500,
    notes: 'Wedding event for 500 guests. Full decoration and catering included.',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2026-002',
    clientName: 'Priya Sharma',
    mobileNumber: '9123456789',
    billingName: 'Sharma Events Pvt Ltd',
    issueDate: '2026-03-05',
    dueDate: '2026-04-05',
    status: 'sent',
    eventType: 'Corporate Event',
    eventStartDate: '2026-03-25',
    eventEndDate: '2026-03-26',
    price: 150000,
    discount: 5000,
    discountType: 'amount',
    discountAmount: 5000,
    gstRate: 18,
    gstAmount: 26100,
    subtotal: 150000,
    total: 171100,
    advance: 50000,
    balanceDue: 121100,
    notes: 'Annual conference for 200 attendees. Audio-visual equipment included.',
  },
  {
    id: '3',
    invoiceNumber: 'INV-2026-003',
    clientName: 'Amit Patel',
    mobileNumber: '9988776655',
    billingName: 'Amit Patel',
    issueDate: '2026-03-10',
    dueDate: '2026-03-20',
    status: 'overdue',
    eventType: 'Birthday Party',
    eventStartDate: '2026-03-18',
    eventEndDate: '2026-03-18',
    price: 75000,
    discount: 15,
    discountType: 'percentage',
    discountAmount: 11250,
    gstRate: 12,
    gstAmount: 7650,
    subtotal: 75000,
    total: 71400,
    advance: 20000,
    balanceDue: 51400,
    notes: 'Birthday celebration for 100 guests with live music.',
  },
  {
    id: '4',
    invoiceNumber: 'INV-2026-004',
    clientName: 'Neha Verma',
    mobileNumber: '9445566778',
    billingName: 'Tech Solutions India',
    issueDate: '2026-03-12',
    dueDate: '2026-04-12',
    status: 'draft',
    eventType: 'Product Launch',
    eventStartDate: '2026-04-01',
    eventEndDate: '2026-04-02',
    price: 200000,
    discount: 0,
    discountType: 'amount',
    discountAmount: 0,
    gstRate: 18,
    gstAmount: 36000,
    subtotal: 200000,
    total: 236000,
    advance: 0,
    balanceDue: 236000,
    notes: 'Product launch event with media coverage and press conference.',
  },
  {
    id: '5',
    invoiceNumber: 'INV-2026-005',
    clientName: 'Vikram Singh',
    mobileNumber: '9871234567',
    billingName: 'Vikram Singh',
    issueDate: '2026-03-08',
    dueDate: '2026-03-22',
    status: 'sent',
    eventType: 'Conference',
    eventStartDate: '2026-03-20',
    eventEndDate: '2026-03-22',
    price: 180000,
    discount: 10000,
    discountType: 'amount',
    discountAmount: 10000,
    gstRate: 18,
    gstAmount: 30600,
    subtotal: 180000,
    total: 200600,
    advance: 80000,
    balanceDue: 120600,
    notes: 'Three-day technology conference with accommodation for speakers.',
  },
];

export const dashboardStats = {
  totalRevenue: 156700,
  outstanding: 46500,
  totalInvoices: 124,
  paidInvoices: 98,
  revenueChange: 12.5,
  outstandingChange: -5.3,
  invoiceChange: 8.2,
  paidChange: 15.7,
};

export const revenueData = [
  { month: 'Jan', revenue: 12400, invoices: 18 },
  { month: 'Feb', revenue: 15800, invoices: 22 },
  { month: 'Mar', revenue: 14200, invoices: 20 },
  { month: 'Apr', revenue: 18600, invoices: 25 },
  { month: 'May', revenue: 16900, invoices: 23 },
  { month: 'Jun', revenue: 21300, invoices: 28 },
  { month: 'Jul', revenue: 19800, invoices: 26 },
  { month: 'Aug', revenue: 23100, invoices: 31 },
  { month: 'Sep', revenue: 20500, invoices: 27 },
  { month: 'Oct', revenue: 24800, invoices: 33 },
  { month: 'Nov', revenue: 22600, invoices: 30 },
  { month: 'Dec', revenue: 26700, invoices: 35 },
];