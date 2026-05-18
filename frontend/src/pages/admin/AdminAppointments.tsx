import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { appointmentApi } from "../../api/api";
import type { AppointmentDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

const STATUSES = ["Pending", "Confirmed", "In Progress", "Waiting for Parts", "Ready for Pickup", "Completed", "Cancelled", "No Show"];

export default function AdminAppointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<AppointmentDto[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [page, setPage] = useState(1);

  const load = () => appointmentApi.getAll().then((d) => setAppointments(d as AppointmentDto[]));
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this appointment?")) return;
    await appointmentApi.delete(id);
    load();
  };

  const filtered = appointments.filter((a) => {
    const matchSearch = `${a.customerName ?? ""} ${a.vehicleNumber ?? ""} ${a.serviceType}`.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const statusColor: Record<string, string> = {
    Pending: "badge-pending",
    Confirmed: "badge-confirmed",
    "In Progress": "badge-staff",
    Completed: "badge-completed",
    Cancelled: "badge-cancelled",
  };

  const priorityColor: Record<string, string> = {
    Normal: "",
    Urgent: "badge-pending",
    High: "badge-pending",
    Emergency: "badge-credit",
    VIP: "badge-admin",
  };

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Appointments</h1>
          <p className="cp-page-sub">{appointments.length} total appointments</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        <div className="search-bar" style={{ flex: 1, marginBottom: 0 }}>
          <input
            placeholder="Search by customer, vehicle, service type..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          style={{ padding: "7px 9px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "var(--surface)", color: "var(--text)", fontSize: ".84rem", fontFamily: "inherit" }}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <table className="data-table">
            <thead>
              <tr>
                <th>Q#</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Service</th>
                <th>Date</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((a) => (
                <tr
                  key={a.id}
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate(`/admin/appointments/${a.id}`)}
                >
                  <td><strong>#{a.queueNumber ?? a.id}</strong></td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: ".82rem" }}>{a.customerName ?? "—"}</div>
                    {a.customerPhone && <div style={{ fontSize: ".72rem", color: "var(--muted)" }}>{a.customerPhone}</div>}
                  </td>
                  <td>{a.vehicleNumber ?? "—"}</td>
                  <td style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.serviceType}</td>
                  <td>{new Date(a.appointmentDate).toLocaleDateString()}{a.appointmentTime ? ` ${a.appointmentTime}` : ""}</td>
                  <td><span className={`badge ${priorityColor[a.priority] ?? ""}`}>{a.priority}</span></td>
                  <td><span className={`badge ${statusColor[a.status] ?? ""}`}>{a.status}</span></td>
                  <td onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
                    <button className="btn btn-edit btn-sm" onClick={() => navigate(`/admin/appointments/${a.id}`)}>View</button>
                    <button className="btn btn-delete btn-sm" onClick={() => handleDelete(a.id)}>Del</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="empty-msg">No appointments found.</td></tr>
              )}
            </tbody>
          </table>
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
      </div>
    </div>
  );
}
