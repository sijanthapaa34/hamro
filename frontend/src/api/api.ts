const BASE = "http://localhost:5033/api";

async function http<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    // try to get the message from the JSON body
    try {
      const body = await res.json();
      throw new Error(body?.message ?? res.statusText);
    } catch (jsonErr) {
      if (jsonErr instanceof Error && jsonErr.message !== res.statusText) throw jsonErr;
      throw new Error(res.statusText);
    }
  }
  // No body cases: 204, 205, or empty content-length
  if (res.status === 204 || res.status === 205) return undefined as T;
  const contentType = res.headers.get("content-type") ?? "";
  const contentLength = res.headers.get("content-length");
  if (contentLength === "0") return undefined as T;
  if (!contentType.includes("application/json")) return undefined as T;
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

const json = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const put = (body: unknown): RequestInit => ({
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// ── Uploads ──
export const uploadApi = {
  productPhotos: (id: number, files: FileList) => {
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    return fetch(`${BASE}/upload/product/${id}/photos`, { method: "POST", body: fd }).then((r) => r.json());
  },
  deleteProductPhoto: (id: number, path: string) =>
    http(`${BASE}/upload/product/${id}/photo?path=${encodeURIComponent(path)}`, { method: "DELETE" }),

  vehiclePhotos: (id: number, files: FileList) => {
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    return fetch(`${BASE}/upload/vehicle/${id}/photos`, { method: "POST", body: fd }).then((r) => r.json());
  },
  deleteVehiclePhoto: (id: number, path: string) =>
    http(`${BASE}/upload/vehicle/${id}/photo?path=${encodeURIComponent(path)}`, { method: "DELETE" }),

  partRequestPhotos: (id: number, files: FileList) => {
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    return fetch(`${BASE}/upload/part-request/${id}/photos`, { method: "POST", body: fd }).then((r) => r.json());
  },
  deletePartRequestPhoto: (id: number, path: string) =>
    http(`${BASE}/upload/part-request/${id}/photo?path=${encodeURIComponent(path)}`, { method: "DELETE" }),

  profilePhoto: (id: number, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return fetch(`${BASE}/upload/customer/${id}/profile-photo`, { method: "POST", body: fd }).then((r) => r.json());
  },
};

// ── Auth ──
export const authApi = {
  login: (d: unknown) => http(`${BASE}/auth/login`, json(d)),
  register: (d: unknown) => http(`${BASE}/auth/register`, json(d)),
  customerLogin: (d: unknown) => http(`${BASE}/auth/customer-login`, json(d)),
  staffLogin: (d: unknown) => http(`${BASE}/auth/staff-login`, json(d)),
  vendorLogin: (d: unknown) => http(`${BASE}/auth/vendor-login`, json(d)),
  sendOtp: (d: unknown) => http(`${BASE}/auth/send-otp`, json(d)),
  verifyOtp: (d: unknown) => http(`${BASE}/auth/verify-otp`, json(d)),
  resetPassword: (d: unknown) => http(`${BASE}/auth/reset-password`, json(d)),
  changePassword: (d: unknown) => http(`${BASE}/auth/change-password`, json(d)),
};

// ── Vendor Portal ──
export const vendorPortalApi = {
  getProfile: (id: number) => http(`${BASE}/vendor-portal/${id}/profile`),
  updateProfile: (id: number, d: unknown) => http(`${BASE}/vendor-portal/${id}/profile`, put(d)),
  getProducts: (id: number) => http(`${BASE}/vendor-portal/${id}/products`),
  getPurchaseInvoices: (id: number) => http(`${BASE}/vendor-portal/${id}/purchase-invoices`),
  getSummary: (id: number) => http(`${BASE}/vendor-portal/${id}/summary`),
};

// ── Staff ──
export const staffApi = {
  getAll: () => http(`${BASE}/staff`),
  getById: (id: number) => http(`${BASE}/staff/${id}`),
  create: (d: unknown) => http(`${BASE}/staff`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/staff/${id}`, put(d)),
  activate: (id: number) => http(`${BASE}/staff/${id}/activate`, { method: "PATCH" }),
  deactivate: (id: number) => http(`${BASE}/staff/${id}/deactivate`, { method: "PATCH" }),
  resetPassword: (id: number) => http(`${BASE}/staff/${id}/reset-password`, { method: "POST" }),
  delete: (id: number) => http(`${BASE}/staff/${id}`, { method: "DELETE" }),
};

// ── Customers ──
export const customerApi = {
  getAll: () => http(`${BASE}/customers`),
  getById: (id: number) => http(`${BASE}/customers/${id}`),
  getDetail: (id: number) => http(`${BASE}/customers/${id}/detail`),
  getOrders: (id: number) => http(`${BASE}/customers/${id}/orders`),
  create: (d: unknown) => http(`${BASE}/customers`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/customers/${id}`, put(d)),
  delete: (id: number) => http(`${BASE}/customers/${id}`, { method: "DELETE" }),
};

// ── Vehicles ──
export const vehicleApi = {
  getAll: () => http(`${BASE}/vehicles`),
  getById: (id: number) => http(`${BASE}/vehicles/${id}`),
  byCustomer: (id: number) => http(`${BASE}/vehicles/by-customer/${id}`),
  create: (d: unknown) => http(`${BASE}/vehicles`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/vehicles/${id}`, put(d)),
  delete: (id: number) => http(`${BASE}/vehicles/${id}`, { method: "DELETE" }),
  search: (q: string) => http(`${BASE}/vehicles/search?q=${encodeURIComponent(q)}`),
};

// ── Categories ──
export const categoryApi = {
  getAll: () => http(`${BASE}/categories`),
  create: (d: unknown) => http(`${BASE}/categories`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/categories/${id}`, put(d)),
  delete: (id: number) => http(`${BASE}/categories/${id}`, { method: "DELETE" }),
};

// ── Suppliers (Vendors) ──
export const supplierApi = {
  getAll: () => http(`${BASE}/suppliers`),
  getById: (id: number) => http(`${BASE}/suppliers/${id}`),
  create: (d: unknown) => http(`${BASE}/suppliers`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/suppliers/${id}`, put(d)),
  delete: (id: number) => http(`${BASE}/suppliers/${id}`, { method: "DELETE" }),
  activate: (id: number) => http(`${BASE}/suppliers/${id}/activate`, { method: "PATCH" }),
  deactivate: (id: number) => http(`${BASE}/suppliers/${id}/deactivate`, { method: "PATCH" }),
  grantPortalAccess: (id: number) =>
    http(`${BASE}/suppliers/${id}/grant-portal-access`, { method: "POST" }),
  revokePortalAccess: (id: number) =>
    http(`${BASE}/suppliers/${id}/revoke-portal-access`, { method: "DELETE" }),
};

// ── Products (Parts) ──
export const productApi = {
  getAll: () => http(`${BASE}/products`),
  getById: (id: number) => http(`${BASE}/products/${id}`),
  create: (d: unknown) => http(`${BASE}/products`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/products/${id}`, put(d)),
  delete: (id: number) => http(`${BASE}/products/${id}`, { method: "DELETE" }),
  withDetails: () => http(`${BASE}/products/with-details`),
};

// ── Orders (Sales) ──
export const orderApi = {
  getAll: () => http(`${BASE}/orders`),
  getById: (id: number) => http(`${BASE}/orders/${id}`),
  create: (d: unknown) => http(`${BASE}/orders`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/orders/${id}`, put(d)),
  delete: (id: number) => http(`${BASE}/orders/${id}`, { method: "DELETE" }),
  withDetails: () => http(`${BASE}/orders/with-details`),
};

// ── Purchase Invoices ──
export const purchaseInvoiceApi = {
  getAll: () => http(`${BASE}/purchaseinvoices`),
  getById: (id: number) => http(`${BASE}/purchaseinvoices/${id}`),
  create: (d: unknown) => http(`${BASE}/purchaseinvoices`, json(d)),
  delete: (id: number) => http(`${BASE}/purchaseinvoices/${id}`, { method: "DELETE" }),
};

// ── Appointments ──
export const appointmentApi = {
  getAll: () => http(`${BASE}/appointments`),
  getById: (id: number) => http(`${BASE}/appointments/${id}`),
  byCustomer: (id: number) => http(`${BASE}/appointments/by-customer/${id}`),
  availableTechnicians: (date: string, time?: string) => {
    const params = new URLSearchParams({ date });
    if (time) params.set("time", time);
    return http<AvailableTechnicianDto[]>(`${BASE}/appointments/available-technicians?${params}`);
  },
  create: (d: unknown) => http(`${BASE}/appointments`, json(d)),
  update: (id: number, d: unknown) => http(`${BASE}/appointments/${id}`, put(d)),
  delete: (id: number) => http(`${BASE}/appointments/${id}`, { method: "DELETE" }),
};

export interface AvailableTechnicianDto {
  id: number;
  fullName: string;
  role: string;
  phone?: string;
  appointmentsOnDate: number;
}

// ── Reviews ──
export const reviewApi = {
  getAll: () => http(`${BASE}/reviews`),
  byCustomer: (id: number) => http(`${BASE}/reviews/by-customer/${id}`),
  create: (d: unknown) => http(`${BASE}/reviews`, json(d)),
  delete: (id: number) => http(`${BASE}/reviews/${id}`, { method: "DELETE" }),
};

// ── Part Requests ──
export const partRequestApi = {
  getAll: () => http(`${BASE}/partrequests`),
  getById: (id: number) => http(`${BASE}/partrequests/${id}`),
  byCustomer: (id: number) => http(`${BASE}/partrequests/by-customer/${id}`),
  create: (d: unknown) => http(`${BASE}/partrequests`, json(d)),
  updateStatus: (id: number, d: unknown) => http(`${BASE}/partrequests/${id}/status`, put(d)),
  delete: (id: number) => http(`${BASE}/partrequests/${id}`, { method: "DELETE" }),
};

// ── Sale Invoices (Teju) ──
export const saleInvoiceApi = {
  getAll: () => http(`${BASE}/saleinvoices`),
  getById: (id: number) => http(`${BASE}/saleinvoices/${id}`),
  byCustomer: (id: number) => http(`${BASE}/saleinvoices/by-customer/${id}`),
  getCredits: () => http(`${BASE}/saleinvoices/credits`),
  create: (d: unknown) => http(`${BASE}/saleinvoices`, json(d)),
  sendEmail: (id: number) => http(`${BASE}/saleinvoices/${id}/send-email`, { method: "POST" }),
  settleCredit: (id: number) => http(`${BASE}/saleinvoices/${id}/settle-credit`, put({})),
  delete: (id: number) => http(`${BASE}/saleinvoices/${id}`, { method: "DELETE" }),
};

// ── Loyalty (Teju) ──
export const loyaltyApi = {
  getAll: () => http(`${BASE}/loyalty`),
  byCustomer: (id: number) => http(`${BASE}/loyalty/by-customer/${id}`),
};

// ── eSewa Payment ──
export const paymentApi = {
  getEsewaConfig: () => http(`${BASE}/payment/esewa-config`),
  initiateEsewa: (d: unknown) => http(`${BASE}/payment/esewa-initiate`, json(d)),
  verifyEsewa: (data: string) => http(`${BASE}/payment/esewa-verify`, json({ data })),
};

// ── Vehicle Makes (Admin management) ──
export const vehicleMakesApi = {
  getAll: () => http<VehicleMakeDto[]>(`${BASE}/vehicle-makes`),
  getById: (id: number) => http<VehicleMakeDto>(`${BASE}/vehicle-makes/${id}`),
  create: (d: { name: string; models?: string[] }) => http(`${BASE}/vehicle-makes`, json(d)),
  update: (id: number, d: { name: string; isActive: boolean; models?: string[] }) =>
    http(`${BASE}/vehicle-makes/${id}`, put(d)),
  addModel: (id: number, modelName: string) =>
    http(`${BASE}/vehicle-makes/${id}/models`, json({ modelName })),
  removeModel: (id: number, modelName: string) =>
    http(`${BASE}/vehicle-makes/${id}/models/${encodeURIComponent(modelName)}`, { method: "DELETE" }),
  delete: (id: number) => http(`${BASE}/vehicle-makes/${id}`, { method: "DELETE" }),
};

export interface VehicleMakeDto {
  id: number;
  name: string;
  isActive: boolean;
  models: string[];
}

// ── Catalog (public dropdown data) ──
export const catalogApi = {
  getAll: () => http<{ makes: CatalogMake[]; categories: CatalogCategory[]; brands: CatalogBrand[] }>(`${BASE}/catalog`),
  getMakes: () => http<CatalogMake[]>(`${BASE}/catalog/makes`),
  getParts: () => http<CatalogCategory[]>(`${BASE}/catalog/parts`),
  getBrands: () => http<CatalogBrand[]>(`${BASE}/catalog/brands`),
};

export interface CatalogMake { id: number; name: string; models: string[] }
export interface CatalogCategory { id: number; name: string; parts: { id: number; name: string }[] }
export interface CatalogBrand { id: number; name: string }
export const dashboardApi = {
  recentActivity: () => http(`${BASE}/dashboard/recent-activity`),
  summary: () => http(`${BASE}/dashboard/summary`),
  financialReport: (period: string, date?: string) => {
    let url = `${BASE}/dashboard/financial-report?period=${period}`;
    if (date) url += `&date=${date}`;
    return http(url);
  },
  lowStock: () => http(`${BASE}/dashboard/low-stock`),
  customerSearch: (q: string) => http(`${BASE}/dashboard/customer-search?q=${encodeURIComponent(q)}`),
  topSpenders: () => http(`${BASE}/dashboard/top-spenders`),
  pendingCredits: () => http(`${BASE}/dashboard/pending-credits`),
};
