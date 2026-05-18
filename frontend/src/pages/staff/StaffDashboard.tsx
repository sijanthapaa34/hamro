import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { appointmentApi, partRequestApi, supplierApi } from "../../api/api";
import type { AppointmentDto, PartRequestDto, SupplierDto } from "../../types";

const STATUS_CLASS: Record<string, string> = {
  Pending: "badge-pending",
  Confirmed: "badge-confirmed",
  "In Progress": "badge-confirmed",
  "Waiting for Parts": "badge-pending",
  "Ready for Pickup": "badge-completed",
  Completed: "badge-completed",
  Cancelled: "badge-cancelled",
  "No Show": "badge-cancelled",
};

const URGENCY_CLASS: Record<string, string> = {
  Normal: "badge-pending",
  Urgent: "badge-confirmed",
  Emergency: "badge-cancelled",
};

const STATUSES = ["Pending", "Reviewing", "Sourcing", "Available", "Fulfilled", "Cancelled"];

type Tab = "appointments" | "parts" | "vendors";

export default function StaffDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const apptDetailPath = user?.role === "Admin" ? "/admin/appointments" : "/admin/appointments"; // staff can view detail too
  const [tab, setTab] = useState<Tab>("appointments");

  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [partRequests, setPartRequests] = useState<PartRequestDto[]>([]);
  const [vendors, setVendors] = useState<SupplierDto[]>([]);
  const [updatingPartId, setUpdatingPartId] = useState<number | null>(null);

  const [apptSearch, setApptSearch] = useState("");
  const [partSearch, setPartSearch] = useState("");
  const [vendorSearch, setVendorSearch] = useState("");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      appointmentApi.getAll(),
      partRequestApi.getAll(),
      supplierApi.getAll(),
    ]).then(([a, p, v]) => {
      setAppointments(a as AppointmentDto[]);
      setPartRequests(p as PartRequestDto[]);
      setVendors(v as SupplierDto[]);
    }).finally(() => setLoading(false));
  }, []);

  const loadParts = () => partRequestApi.getAll().then((d) => setPartRequests(d as PartRequestDto[]));

  const handlePartStatusChange = async (id: number, status: string) => {
    setUpdatingPartId(id);
    await partRequestApi.updateStatus(id, { status });
    setUpdatingPartId(null);
    loadParts();
  };

  const upcoming = appointments.filter(
    (a) => !["Cancelled", "Completed", "No Show"].includes(a.status)
  );

  const filteredAppts = upcoming.filter((a) => {
    const q = apptSearch.toLowerCase();
    return (
      a.serviceType.toLowerCase().includes(q) ||
      (a.customerName ?? "").toLowerCase().includes(q) ||
      (a.assignedTechnicianName ?? "").toLowerCase().includes(q) ||
      (a.vehicleNumber ?? "").toLowerCase().includes(q)
    );
  });

  const filteredParts = partRequests.filter((p) => {
    const q = partSearch.toLowerCase();
    return (
      p.partName.toLowerCase().includes(q) ||
      (p.customerName ?? "").toLowerCase().includes(q) ||
      (p.status ?? "").toLowerCase().includes(q)
    );
  });

  const filteredVendors = vendors.filter((v) => {
    const q = vendorSearch.toLowerCase();
    return (
      v.name.toLowerCase().includes(q) ||
      v.email.toLowerCase().includes(q) ||
      (v.contactPerson ?? "").toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="cp-page">
        <p style={{ color: "var(--muted)", padding: 32 }}>Loading...</p>
      </div>
    );
  }

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Staff Dashboard</h1>
          <p className="cp-page-sub">
            {upcoming.length} upcoming appointment{upcoming.length !== 1 ? "s" : ""} &middot;{" "}
            {partRequests.filter((p) => p.status === "Pending").length} open part requests
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {(["appointments", "parts", "vendors"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: "8px 16px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontWeight: tab === t ? 600 : 400,
              color: tab === t ? "var(--primary)" : "var(--muted)",
              borderBottom: tab === t ? "2px solid var(--primary)" : "2px solid transparent",
              marginBottom: -1,
              fontSize: ".88rem",
            }}
          >
            {t === "appointments" && `Appointments (${upcoming.length})`}
            {t === "parts" && `Part Requests (${partRequests.length})`}
            {t === "vendors" && `Vendors (${vendors.length})`}
          </button>
        ))}
      </div>

      {tab === "appointments" && (
        <>
          <div className="search-bar" style={{ marginBottom: 12 }}>
            <input
              placeholder="Search by service, customer, technician, vehicle..."
              value={apptSearch}
              onChange={(e) => setApptSearch(e.target.value)}
            />
          </div>
          {filteredAppts.length === 0 ? (
            <div className="cp-empty">
              <p>{apptSearch ? "No appointments match your search." : "No upcoming appointments."}</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date / Time</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Service</th>
                  <th>Technician</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppts.map((a) => {
                  const d = new Date(a.appointmentDate);
                  const services = a.serviceType.split(",").map((s) => s.trim());
                  return (
                    <tr
                      key={a.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => navigate(`/admin/appointments/${a.id}`)}
                    >
                      <td>
                        <strong>{d.toLocaleDateString()}</strong>
                        {a.appointmentTime && (
                          <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>{a.appointmentTime}</div>
                        )}
                      </td>
                      <td>
                        <div>{a.customerName ?? "—"}</div>
                        {a.customerPhone && (
                          <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>{a.customerPhone}</div>
                        )}
                      </td>
                      <td>{a.vehicleNumber ?? "—"}</td>
                      <td>
                        <div>{services[0]}</div>
                        {services.length > 1 && (
                          <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>+{services.length - 1} more</div>
                        )}
                      </td>
                      <td>{a.assignedTechnicianName ?? <span style={{ color: "var(--muted)" }}>Unassigned</span>}</td>
                      <td>
                        {a.priority !== "Normal" ? (
                          <span className={`badge badge-cancelled`}>{a.priority}</span>
                        ) : (
                          <span style={{ color: "var(--muted)", fontSize: ".8rem" }}>Normal</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${STATUS_CLASS[a.status] ?? ""}`}>{a.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab === "parts" && (
        <>
          <div className="search-bar" style={{ marginBottom: 12 }}>
            <input
              placeholder="Search by part name, customer, status..."
              value={partSearch}
              onChange={(e) => setPartSearch(e.target.value)}
            />
          </div>
          {filteredParts.length === 0 ? (
            <div className="cp-empty">
              <p>{partSearch ? "No part requests match your search." : "No part requests yet."}</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Part</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Qty</th>
                  <th>Urgency</th>
                  <th>Installation</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredParts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.partName}</strong>
                      {p.partCategory && (
                        <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>{p.partCategory}</div>
                      )}
                      {p.preferredBrand && (
                        <div style={{ fontSize: ".75rem", color: "var(--muted)" }}>Brand: {p.preferredBrand}</div>
                      )}
                    </td>
                    <td>
                      <div>{p.customerName ?? "—"}</div>
                    </td>
                    <td>
                      {p.vehicleNumber ?? p.plateNumber ?? (
                        p.vehicleMake ? `${p.vehicleMake} ${p.vehicleModel ?? ""} ${p.vehicleYear ?? ""}`.trim() : "—"
                      )}
                    </td>
                    <td>{p.quantity}</td>
                    <td>
                      <span className={`badge ${URGENCY_CLASS[p.urgency] ?? "badge-pending"}`}>{p.urgency}</span>
                    </td>
                    <td>{p.needsInstallation ? "Yes" : "No"}</td>
                    <td>
                      <select
                        value={p.status}
                        disabled={updatingPartId === p.id}
                        onChange={(e) => handlePartStatusChange(p.id, e.target.value)}
                        style={{ padding: "2px 6px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".77rem", fontFamily: "inherit" }}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ fontSize: ".78rem", color: "var(--muted)" }}>
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab === "vendors" && (
        <>
          <div className="search-bar" style={{ marginBottom: 12 }}>
            <input
              placeholder="Search by name, email, contact person…"
              value={vendorSearch}
              onChange={(e) => setVendorSearch(e.target.value)}
            />
          </div>
          {filteredVendors.length === 0 ? (
            <div className="cp-empty">
              <p>{vendorSearch ? "No vendors match your search." : "No vendors registered."}</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Contact Person</th>
                  <th>Status</th>
                  <th>Portal</th>
                </tr>
              </thead>
              <tbody>
                {filteredVendors.map((v) => (
                  <tr key={v.id}>
                    <td><strong>{v.name}</strong></td>
                    <td>{v.email}</td>
                    <td>{v.phone ?? "—"}</td>
                    <td>{v.contactPerson ?? "—"}</td>
                    <td>
                      <span className={`badge ${v.isActive ? "badge-paid" : "badge-cancelled"}`}>
                        {v.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${v.hasPortalAccess ? "badge-confirmed" : "badge-cancelled"}`}>
                        {v.hasPortalAccess ? "Has Access" : "No Access"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
