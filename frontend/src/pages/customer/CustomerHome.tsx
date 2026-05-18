import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const tiles = [
  {
    to: "/my-vehicles",
    label: "My Vehicles",
    desc: "Manage your registered vehicles",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/>
        <rect x="9" y="11" width="14" height="10" rx="2"/>
        <circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
      </svg>
    ),
  },
  {
    to: "/my-orders",
    label: "Purchase History",
    desc: "View all your past orders",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 0 1-8 0"/>
      </svg>
    ),
  },
  {
    to: "/appointments",
    label: "Appointments",
    desc: "Book a service visit",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="4" width="18" height="18" rx="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
  },
  {
    to: "/part-requests",
    label: "Request Parts",
    desc: "Request unavailable parts",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/>
      </svg>
    ),
  },
  {
    to: "/my-invoices",
    label: "My Invoices",
    desc: "View invoices & loyalty points",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    to: "/reviews",
    label: "Reviews",
    desc: "Share your experience",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ),
  },
];

export default function CustomerHome() {
  const { user } = useAuth();

  return (
    <div className="cp-page">
      <div className="cp-welcome">
        <div>
          <h1 className="cp-welcome-title">Welcome back, {user?.name}</h1>
          <p className="cp-welcome-sub">What would you like to do today?</p>
        </div>
      </div>
      <div className="cp-tile-grid">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="cp-tile">
            <div className="cp-tile-icon">{t.icon}</div>
            <div>
              <div className="cp-tile-label">{t.label}</div>
              <div className="cp-tile-desc">{t.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
