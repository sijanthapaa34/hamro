import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { uploadApi, customerApi } from "../api/api";
import type { CustomerDto } from "../types";

const API_BASE = "http://localhost:5033";

export default function Navbar() {
  const { user, darkMode, logout, toggleDark } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  // load profile photo for customers
  useEffect(() => {
    if (user?.role === "Customer") {
      customerApi.getById(user.id).then((d) => {
        const c = d as CustomerDto;
        if (c.profilePhoto) setProfilePhoto(c.profilePhoto);
      });
    }
  }, [user]);

  // close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!user) return null;

  const active = (path: string) =>
    location.pathname.startsWith(path) && (path !== "/" || location.pathname === "/")
      ? "nav-link nav-link--active"
      : "nav-link";

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate("/login");
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const res = await uploadApi.profilePhoto(user.id, file) as { profilePhoto: string };
    setProfilePhoto(res.profilePhoto);
    e.target.value = "";
  };

  // initials from name
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <nav className="navbar">
      <Link to="/app" className="navbar-brand">
        {/* Wrench icon logo — cobalt blue square, matches profile avatar */}
        <div className="navbar-logo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
        </div>
        <span className="navbar-brand-text">Sangrila Garage</span>
      </Link>

      <div className="navbar-links">
        {(user.role === "Admin" || user.role === "Staff") && (
          <>
            {user.role === "Staff" && (
              <Link to="/staff-dashboard" className={active("/staff-dashboard")}>Dashboard</Link>
            )}
            <Link to="/products"      className={active("/products")}>Parts</Link>
            <Link to="/customers"     className={active("/customers")}>Customers</Link>
            <Link to="/orders"        className={active("/orders")}>Sales</Link>
            <Link to="/billing"       className={active("/billing")}>Billing</Link>
            <Link to="/vendors"       className={active("/vendors")}>Vendors</Link>
            <Link to="/staff-reports" className={active("/staff-reports")}>Reports</Link>
          </>
        )}
        {user.role === "Admin" && (
          <>
            <Link to="/admin/appointments"  className={active("/admin/appointments")}>Appointments</Link>
            <Link to="/admin/part-requests" className={active("/admin/part-requests")}>Requests</Link>
            <Link to="/staff"               className={active("/staff")}>Staff</Link>
            <Link to="/vendors"             className={active("/vendors")}>Vendors</Link>
            <Link to="/admin/categories"    className={active("/admin/categories")}>Categories</Link>
            <Link to="/purchase-invoices"   className={active("/purchase-invoices")}>Purchases</Link>
            <Link to="/reports"             className={active("/reports")}>Finance</Link>
          </>
        )}
        {user.role === "Customer" && (
          <>
            <Link to="/my-vehicles"   className={active("/my-vehicles")}>Vehicles</Link>
            <Link to="/my-orders"     className={active("/my-orders")}>Orders</Link>
            <Link to="/my-invoices"   className={active("/my-invoices")}>Invoices</Link>
            <Link to="/appointments"  className={active("/appointments")}>Appointments</Link>
            <Link to="/part-requests" className={active("/part-requests")}>Part Requests</Link>
            <Link to="/reviews"       className={active("/reviews")}>Reviews</Link>
          </>
        )}
        {user.role === "Vendor" && (
          <>
            <Link to="/" className={active("/")}>Dashboard</Link>
          </>
        )}
      </div>

      {/* Profile avatar + dropdown */}
      <div className="profile-wrap" ref={dropRef}>
        <button
          className="profile-avatar"
          onClick={() => setOpen((v) => !v)}
          aria-label="Profile menu"
        >
          {profilePhoto
            ? <img src={`${API_BASE}${profilePhoto}`} alt="profile" className="profile-avatar-img" />
            : initials}
        </button>

        {open && (
          <div className="profile-dropdown">
            {/* User info header */}
            <div className="pd-header">
              <div className="pd-avatar">
                {profilePhoto
                  ? <img src={`${API_BASE}${profilePhoto}`} alt="profile" className="pd-avatar-img" />
                  : initials}
              </div>
              <div className="pd-info">
                <span className="pd-name">{user.name}</span>
                <span className="pd-email">{user.email}</span>
                <span className="pd-role">{user.role}</span>
              </div>
            </div>

            <div className="pd-divider" />

            {/* Change profile photo — customers only */}
            {user.role === "Customer" && (
              <>
                <button className="pd-item" onClick={() => fileRef.current?.click()}>
                  <span className="pd-item-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                      <circle cx="12" cy="13" r="4"/>
                    </svg>
                  </span>
                  Change Profile Photo
                </button>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handlePhotoUpload} />
                <div className="pd-divider" />
              </>
            )}

            {/* Dark / Light mode toggle */}
            <button className="pd-item" onClick={toggleDark}>
              <span className="pd-item-icon">
                {darkMode ? (
                  // sun
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/>
                    <line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/>
                    <line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                ) : (
                  // moon
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                  </svg>
                )}
              </span>
              {darkMode ? "Light Mode" : "Dark Mode"}
              <span className="pd-item-badge">{darkMode ? "ON" : "OFF"}</span>
            </button>

            <div className="pd-divider" />

            {/* Sign out */}
            <button className="pd-item pd-item--danger" onClick={handleLogout}>
              <span className="pd-item-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </span>
              Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
