// ── Auth ──
export interface LoginResponse {
  id: number;
  name: string;
  email: string;
  role: "Admin" | "Staff" | "Customer" | "Vendor";
  mustChangePassword?: boolean;
}

// ── Staff ──
export interface StaffDto {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
}

// ── Customer ──
export interface CustomerDto {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  profilePhoto?: string;
  createdAt: string;
}

export interface CustomerDetailDto extends CustomerDto {
  vehicles: VehicleDto[];
  orders: OrderDto[];
}

// ── Vehicle ──
export interface VehicleDto {
  id: number;
  vehicleNumber: string;
  vinNumber?: string;
  engineNumber?: string;
  make: string;
  model: string;
  variant?: string;
  year?: number;
  color?: string;
  vehicleType?: string;
  fuelType?: string;
  transmission?: string;
  driveType?: string;
  bodyNumber?: string;
  odometer?: number;
  customerId: number;
  photos: string[];
}

// ── Category ──
export interface CategoryDto {
  id: number;
  name: string;
}

// ── Supplier ──
export interface SupplierDto {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  contactPerson?: string;
  isActive: boolean;
  hasPortalAccess: boolean;
  createdAt: string;
}

// ── Product ──
export interface ProductDto {
  id: number;
  name: string;
  sku: string;
  price: number;
  costPrice?: number;
  stockQty: number;
  minStockQty: number;
  brand?: string;
  unit?: string;
  description?: string;
  categoryId: number;
  supplierId: number;
  photos: string[];
}

// ── Order ──
export interface OrderDto {
  id: number;
  orderDate: string;
  status: string;
  notes?: string;
  customerId: number;
  itemCount: number;
}

export interface OrderItemSummary {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderDetailDto {
  id: number;
  orderDate: string;
  status: string;
  customerId: number;
  orderItems: OrderItemSummary[];
}

// ── Purchase Invoice ──
export interface PurchaseInvoiceItemDto {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitCost: number;
}

export interface PurchaseInvoiceDto {
  id: number;
  invoiceDate: string;
  supplierId: number;
  supplierName: string;
  totalAmount: number;
  notes?: string;
  items: PurchaseInvoiceItemDto[];
}

// ── Appointment ──
export interface AppointmentDto {
  id: number;
  appointmentDate: string;
  appointmentTime?: string;
  estimatedDuration?: string;
  serviceBay?: string;
  assignedTechnicianId?: string;
  assignedTechnicianName?: string;
  priority: string;
  serviceType: string;
  specificComplaint?: string;
  warningLights?: string;
  hasNoiseVibration: boolean;
  isBreakdownEmergency: boolean;
  inspectionAreas?: string;
  waitingAtGarage: boolean;
  pickupRequired: boolean;
  deliveryRequired: boolean;
  pickupAddress?: string;
  preferredPickupTime?: string;
  estimatedCost?: number;
  diagnosisFee?: number;
  approvalThreshold?: number;
  paymentMethodPreference?: string;
  preferredContactMethod?: string;
  currentOdometer?: number;
  fuelLevel?: string;
  internalNotes?: string;
  partsRequired?: string;
  queueNumber?: number;
  status: string;
  notes?: string;
  customerId: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  vehicleId?: number;
  vehicleNumber?: string;
  vehicleVin?: string;
  createdAt: string;
}

// ── Review ──
export interface ReviewDto {
  id: number;
  rating: number;
  comment?: string;
  customerId: number;
  customerName?: string;
  createdAt: string;
}

// ── Part Request ──
export interface PartRequestDto {
  id: number;
  partName: string;
  partCategory?: string;
  preferredBrand?: string;
  quantity: number;
  vehicleId?: number;
  vehicleNumber?: string;
  plateNumber?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  description?: string;
  photos: string[];
  urgency: string;
  needsInstallation: boolean;
  fulfillmentMethod?: string;
  preferredAppointmentDate?: string;
  status: string;
  customerId: number;
  customerName?: string;
  createdAt: string;
}

// ── Dashboard ──
export interface DashboardSummary {
  totalCategories: number;
  totalSuppliers: number;
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  totalStaff: number;
  totalRevenue: number;
  lowStockProducts: number;
}

export interface FinancialReport {
  period: string;
  date: string;
  totalSales: number;
  totalOrders: number;
  totalPurchases: number;
  profit: number;
}
