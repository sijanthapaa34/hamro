import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import type { ReactNode } from "react";

// Public
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import { PaymentSuccess, PaymentFailure } from "./pages/PaymentResult";

// Admin pages
import Dashboard from "./pages/admin/Dashboard";
import AdminHome from "./pages/admin/AdminHome";
import StaffManagement from "./pages/admin/StaffManagement";
import PurchaseInvoices from "./pages/admin/PurchaseInvoices";
import Reports from "./pages/admin/Reports";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminVehicles from "./pages/admin/AdminVehicles";
import AdminAppointments from "./pages/admin/AdminAppointments";
import AdminAppointmentDetail from "./pages/admin/AdminAppointmentDetail";
import AdminPartRequests from "./pages/admin/AdminPartRequests";
import AdminReviews from "./pages/admin/AdminReviews";
import CategoriesManagement from "./pages/admin/CategoriesManagement";
import VehicleMakesManagement from "./pages/admin/VehicleMakesManagement";

// Shared (Admin + Staff)
import PartsManagement from "./pages/shared/PartsManagement";
import CustomerManagement from "./pages/shared/CustomerManagement";
import CustomerDetail from "./pages/shared/CustomerDetail";
import SalesOrders from "./pages/shared/SalesOrders";
import Billing from "./pages/shared/Billing";
import VendorManagement from "./pages/shared/VendorManagement";

// Staff pages
import StaffReports from "./pages/staff/StaffReports";
import StaffDashboard from "./pages/staff/StaffDashboard";

// Customer pages
import CustomerHome from "./pages/customer/CustomerHome";
import MyVehicles from "./pages/customer/MyVehicles";
import VehicleDetail from "./pages/customer/VehicleDetail";
import MyOrders from "./pages/customer/MyOrders";
import OrderDetail from "./pages/customer/OrderDetail";
import Appointments from "./pages/customer/Appointments";
import AppointmentDetail from "./pages/customer/AppointmentDetail";
import PartRequests from "./pages/customer/PartRequests";
import PartRequestDetail from "./pages/customer/PartRequestDetail";
import Reviews from "./pages/customer/Reviews";
import MyInvoices from "./pages/customer/MyInvoices";
import InvoiceDetail from "./pages/customer/InvoiceDetail";

// Vendor pages
import VendorDashboard from "./pages/vendor/VendorDashboard";

// ── Route guards ──────────────────────────────────────────────────────────────
function RequireAuth({ children, roles }: { children: ReactNode; roles?: string[] }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;
  return <>{children}</>;
}

// ── App shell (Navbar + main + Footer) — only for authenticated routes ────────
function AppShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <div className="app-layout">
      <div className="navbar-wrap">
        <Navbar />
      </div>
      <main className="app-main">{children}</main>
      {user?.role === "Customer" && <Footer />}
    </div>
  );
}

// ── Authenticated home — redirects based on role ──────────────────────────────
function AppHome() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "Customer") return <CustomerHome />;
  if (user.role === "Vendor")   return <VendorDashboard />;
  if (user.role === "Admin")    return <AdminHome />;
  if (user.role === "Staff")    return <StaffDashboard />;
  return <Dashboard />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* ── Public (no Navbar) ── */}
      <Route path="/"               element={<Landing />} />
      <Route path="/login"          element={<Login />} />
      <Route path="/register"       element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/payment/success" element={<PaymentSuccess />} />
      <Route path="/payment/failure" element={<PaymentFailure />} />

      {/* ── Authenticated (with Navbar) ── */}
      <Route path="/app" element={<AppShell><RequireAuth><AppHome /></RequireAuth></AppShell>} />
      <Route path="/dashboard" element={<AppShell><RequireAuth roles={["Admin"]}><Dashboard /></RequireAuth></AppShell>} />

      {/* Admin only */}
      <Route path="/staff"              element={<AppShell><RequireAuth roles={["Admin"]}><StaffManagement /></RequireAuth></AppShell>} />
      <Route path="/purchase-invoices"  element={<AppShell><RequireAuth roles={["Admin"]}><PurchaseInvoices /></RequireAuth></AppShell>} />
      <Route path="/reports"            element={<AppShell><RequireAuth roles={["Admin"]}><Reports /></RequireAuth></AppShell>} />
      <Route path="/admin/customers"    element={<AppShell><RequireAuth roles={["Admin"]}><AdminCustomers /></RequireAuth></AppShell>} />
      <Route path="/admin/customers/:id" element={<AppShell><RequireAuth roles={["Admin"]}><CustomerDetail /></RequireAuth></AppShell>} />
      <Route path="/admin/vehicles"     element={<AppShell><RequireAuth roles={["Admin"]}><AdminVehicles /></RequireAuth></AppShell>} />
      <Route path="/admin/appointments" element={<AppShell><RequireAuth roles={["Admin"]}><AdminAppointments /></RequireAuth></AppShell>} />
      <Route path="/admin/appointments/:id" element={<AppShell><RequireAuth roles={["Admin"]}><AdminAppointmentDetail /></RequireAuth></AppShell>} />
      <Route path="/admin/part-requests" element={<AppShell><RequireAuth roles={["Admin"]}><AdminPartRequests /></RequireAuth></AppShell>} />
      <Route path="/admin/reviews"      element={<AppShell><RequireAuth roles={["Admin"]}><AdminReviews /></RequireAuth></AppShell>} />
      <Route path="/admin/categories"   element={<AppShell><RequireAuth roles={["Admin"]}><CategoriesManagement /></RequireAuth></AppShell>} />
      <Route path="/admin/vehicle-makes" element={<AppShell><RequireAuth roles={["Admin"]}><VehicleMakesManagement /></RequireAuth></AppShell>} />

      {/* Admin + Staff */}
      <Route path="/vendors"       element={<AppShell><RequireAuth roles={["Admin","Staff"]}><VendorManagement /></RequireAuth></AppShell>} />
      <Route path="/products"      element={<AppShell><RequireAuth roles={["Admin","Staff"]}><PartsManagement /></RequireAuth></AppShell>} />
      <Route path="/customers"     element={<AppShell><RequireAuth roles={["Admin","Staff"]}><CustomerManagement /></RequireAuth></AppShell>} />
      <Route path="/customers/:id" element={<AppShell><RequireAuth roles={["Admin","Staff"]}><CustomerDetail /></RequireAuth></AppShell>} />
      <Route path="/orders"        element={<AppShell><RequireAuth roles={["Admin","Staff"]}><SalesOrders /></RequireAuth></AppShell>} />
      <Route path="/billing"       element={<AppShell><RequireAuth roles={["Admin","Staff"]}><Billing /></RequireAuth></AppShell>} />
      <Route path="/staff-reports" element={<AppShell><RequireAuth roles={["Admin","Staff"]}><StaffReports /></RequireAuth></AppShell>} />
      <Route path="/staff-dashboard" element={<AppShell><RequireAuth roles={["Staff"]}><StaffDashboard /></RequireAuth></AppShell>} />

      {/* Customer only */}
      <Route path="/my-vehicles"       element={<AppShell><RequireAuth roles={["Customer"]}><MyVehicles /></RequireAuth></AppShell>} />
      <Route path="/my-vehicles/:id"   element={<AppShell><RequireAuth roles={["Customer"]}><VehicleDetail /></RequireAuth></AppShell>} />
      <Route path="/my-orders"         element={<AppShell><RequireAuth roles={["Customer"]}><MyOrders /></RequireAuth></AppShell>} />
      <Route path="/my-orders/:id"     element={<AppShell><RequireAuth roles={["Customer"]}><OrderDetail /></RequireAuth></AppShell>} />
      <Route path="/appointments"      element={<AppShell><RequireAuth roles={["Customer"]}><Appointments /></RequireAuth></AppShell>} />
      <Route path="/appointments/:id"  element={<AppShell><RequireAuth roles={["Customer"]}><AppointmentDetail /></RequireAuth></AppShell>} />
      <Route path="/part-requests"     element={<AppShell><RequireAuth roles={["Customer"]}><PartRequests /></RequireAuth></AppShell>} />
      <Route path="/part-requests/:id" element={<AppShell><RequireAuth roles={["Customer"]}><PartRequestDetail /></RequireAuth></AppShell>} />
      <Route path="/reviews"           element={<AppShell><RequireAuth roles={["Customer"]}><Reviews /></RequireAuth></AppShell>} />
      <Route path="/my-invoices"       element={<AppShell><RequireAuth roles={["Customer"]}><MyInvoices /></RequireAuth></AppShell>} />
      <Route path="/my-invoices/:id"   element={<AppShell><RequireAuth roles={["Customer"]}><InvoiceDetail /></RequireAuth></AppShell>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
