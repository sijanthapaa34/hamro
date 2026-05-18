import { useState, useEffect } from "react";
import { vehicleApi } from "../../api/api";
import type { VehicleDto } from "../../types";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 12;
const API_BASE = "http://localhost:5033";

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState<VehicleDto[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<VehicleDto | null>(null);

  const load = () => vehicleApi.getAll().then((d) => setVehicles(d as VehicleDto[]));
  useEffect(() => { load(); }, []);

  const handleSearch = async () => {
    if (!search.trim()) { load(); return; }
    const r = await vehicleApi.search(search);
    setVehicles(r as VehicleDto[]);
    setPage(1);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this vehicle? This cannot be undone.")) return;
    await vehicleApi.delete(id);
    if (selected?.id === id) setSelected(null);
    load();
  };

  const filtered = vehicles.filter((v) =>
    `${v.vehicleNumber} ${v.make} ${v.model} ${v.color ?? ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Vehicles</h1>
          <p className="cp-page-sub">{vehicles.length} vehicles registered</p>
        </div>
      </div>

      <div className="search-bar">
        <input
          placeholder="Search by plate, make, model..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        {search && <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(""); load(); }}>Clear</button>}
      </div>

      <div className="two-col">
        <div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Plate</th>
                <th>Make / Model</th>
                <th>Year</th>
                <th>Type</th>
                <th>Fuel</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((v) => (
                <tr
                  key={v.id}
                  className={selected?.id === v.id ? "row-selected" : ""}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelected(v)}
                >
                  <td>
                    {v.photos?.[0] ? (
                      <img src={`${API_BASE}${v.photos[0]}`} alt={v.vehicleNumber} className="table-thumb" />
                    ) : (
                      <div className="table-thumb-placeholder" />
                    )}
                  </td>
                  <td><strong>{v.vehicleNumber}</strong></td>
                  <td>{v.make} {v.model}{v.variant ? ` · ${v.variant}` : ""}</td>
                  <td>{v.year ?? "—"}</td>
                  <td>{v.vehicleType ?? "—"}</td>
                  <td>{v.fuelType ?? "—"}</td>
                  <td onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
                    <button className="btn btn-delete btn-sm" onClick={() => handleDelete(v.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="empty-msg">No vehicles found.</td></tr>
              )}
            </tbody>
          </table>
          <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="detail-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
              <h3>{selected.vehicleNumber}</h3>
              <button className="mv-close-btn" onClick={() => setSelected(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {/* Photos */}
            {selected.photos && selected.photos.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                {selected.photos.map((p) => (
                  <img key={p} src={`${API_BASE}${p}`} alt="vehicle" style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 6, border: "1px solid var(--border)" }} />
                ))}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 5, fontSize: ".82rem" }}>
              <div><strong>Make / Model:</strong> {selected.make} {selected.model}{selected.variant ? ` · ${selected.variant}` : ""}</div>
              {selected.year && <div><strong>Year:</strong> {selected.year}</div>}
              {selected.color && <div><strong>Color:</strong> {selected.color}</div>}
              {selected.vehicleType && <div><strong>Type:</strong> {selected.vehicleType}</div>}
              {selected.fuelType && <div><strong>Fuel:</strong> {selected.fuelType}</div>}
              {selected.transmission && <div><strong>Transmission:</strong> {selected.transmission}</div>}
              {selected.driveType && <div><strong>Drive:</strong> {selected.driveType}</div>}
              {selected.odometer && <div><strong>Odometer:</strong> {selected.odometer.toLocaleString()} km</div>}
              {selected.vinNumber && <div><strong>VIN:</strong> {selected.vinNumber}</div>}
              {selected.engineNumber && <div><strong>Engine No.:</strong> {selected.engineNumber}</div>}
              {selected.bodyNumber && <div><strong>Body No.:</strong> {selected.bodyNumber}</div>}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", marginTop: 14, paddingTop: 14 }}>
              <button className="btn btn-delete btn-sm" onClick={() => handleDelete(selected.id)}>Delete Vehicle</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
