import { useState, useEffect, useRef } from "react";
import { saleInvoiceApi, orderApi, loyaltyApi, paymentApi } from "../../api/api";
import Pagination from "../../components/Pagination";

const PAGE_SIZE = 10;

interface SaleInvoice {
  id: number; invoiceNumber: string; invoiceDate: string;
  customerId: number; customerName: string; customerEmail: string;
  orderId: number; subTotal: number; discountAmount: number;
  taxAmount: number; totalAmount: number; paymentStatus: string;
  creditAmount: number; creditDueDate?: string;
  loyaltyPointsEarned: number; loyaltyPointsUsed: number;
  notes?: string; emailSent: boolean; emailSentAt?: string;
  lineItems: { productName: string; quantity: number; unitPrice: number; subtotal: number }[];
}

interface OrderSummary {
  id: number;
  customer: { id: number; firstName: string; lastName: string };
  status: string; orderDate: string;
  orderItems: { productName: string; quantity: number; unitPrice: number }[];
}

interface LoyaltyAccount {
  customerId: number; customerName: string;
  totalPoints: number; availablePoints: number;
  tier: string; discountPercent: number;
}

type Tab = "invoices" | "create" | "credits" | "loyalty";

function EsewaPayButton({ invoiceId, amount }: { invoiceId: number; amount: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [payload, setPayload] = useState<Record<string, string> | null>(null);

  const handlePay = async () => {
    const res = await paymentApi.initiateEsewa({ invoiceId, amount, taxAmount: 0, serviceCharge: 0, deliveryCharge: 0 }) as Record<string, string | number>;
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(res)) { if (k !== "paymentUrl") fields[k] = String(v); }
    setPayload(fields);
    setTimeout(() => formRef.current?.submit(), 50);
  };

  return (
    <>
      <button className="btn btn-sm" style={{ background: "#60bb46", color: "#fff", border: "none", borderRadius: 6, padding: "6px 14px", fontWeight: 600 }} onClick={handlePay}>
        <img src="https://esewa.com.np/common/images/esewa_logo.png" alt="eSewa" style={{ height: 16, verticalAlign: "middle", marginRight: 6 }} />
        Pay with eSewa
      </button>
      {payload && (
        <form ref={formRef} method="POST" action="https://rc-epay.esewa.com.np/api/epay/main/v2/form" style={{ display: "none" }}>
          {Object.entries(payload).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        </form>
      )}
    </>
  );
}

const tierColor = (tier: string) =>
  tier === "Gold" ? "#f59e0b" : tier === "Silver" ? "#6b7280" : "#92400e";

export default function Billing() {
  const [tab, setTab] = useState<Tab>("invoices");
  const [invoices, setInvoices] = useState<SaleInvoice[]>([]);
  const [credits, setCredits] = useState<any[]>([]);
  const [loyalty, setLoyalty] = useState<LoyaltyAccount[]>([]);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [selected, setSelected] = useState<SaleInvoice | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const printRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({ orderId: "", discountAmount: "0", taxAmount: "0", loyaltyPointsUsed: "0", paymentStatus: "Paid", creditAmount: "0", creditDueDate: "", notes: "" });
  const [selectedOrder, setSelectedOrder] = useState<OrderSummary | null>(null);
  const [customerLoyalty, setCustomerLoyalty] = useState<LoyaltyAccount | null>(null);

  const loadInvoices = () => saleInvoiceApi.getAll().then((d) => setInvoices(d as SaleInvoice[]));
  const loadCredits  = () => saleInvoiceApi.getCredits().then((d) => setCredits(d as any[]));
  const loadLoyalty  = () => loyaltyApi.getAll().then((d) => setLoyalty(d as LoyaltyAccount[]));

  useEffect(() => {
    loadInvoices(); loadCredits(); loadLoyalty();
    orderApi.withDetails().then((d) => setOrders(d as OrderSummary[]));
  }, []);

  const handleOrderSelect = async (orderId: string) => {
    setForm((p) => ({ ...p, orderId }));
    const order = orders.find((o) => o.id === parseInt(orderId));
    setSelectedOrder(order ?? null);
    if (order) {
      const la = await loyaltyApi.byCustomer(order.customer.id) as LoyaltyAccount;
      setCustomerLoyalty(la);
    }
  };

  const subTotal = selectedOrder ? selectedOrder.orderItems.reduce((s, i) => s + i.quantity * i.unitPrice, 0) : 0;
  const loyaltyDiscount = parseFloat(form.loyaltyPointsUsed) * 0.01;
  const totalDiscount = parseFloat(form.discountAmount || "0") + loyaltyDiscount;
  const total = subTotal - totalDiscount + parseFloat(form.taxAmount || "0");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await saleInvoiceApi.create({
      orderId: parseInt(form.orderId),
      discountAmount: parseFloat(form.discountAmount),
      taxAmount: parseFloat(form.taxAmount),
      loyaltyPointsUsed: parseInt(form.loyaltyPointsUsed),
      paymentStatus: form.paymentStatus,
      creditAmount: parseFloat(form.creditAmount),
      creditDueDate: form.creditDueDate || null,
      notes: form.notes,
    });
    setForm({ orderId: "", discountAmount: "0", taxAmount: "0", loyaltyPointsUsed: "0", paymentStatus: "Paid", creditAmount: "0", creditDueDate: "", notes: "" });
    setSelectedOrder(null); setCustomerLoyalty(null);
    loadInvoices(); loadCredits(); loadLoyalty();
    setTab("invoices");
  };

  const handleSendEmail = async (id: number) => {
    await saleInvoiceApi.sendEmail(id);
    loadInvoices();
    if (selected?.id === id) setSelected((p) => p ? { ...p, emailSent: true } : p);
  };

  const handleSettleCredit = async (id: number) => {
    if (!confirm("Mark this credit as settled?")) return;
    await saleInvoiceApi.settleCredit(id);
    loadCredits(); loadInvoices();
  };

  const filtered = invoices.filter((inv) =>
    inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase())
  );

  const TABS: { key: Tab; label: string }[] = [
    { key: "invoices", label: "Invoices" },
    { key: "create",   label: "New Invoice" },
    { key: "credits",  label: `Credits (${credits.length})` },
    { key: "loyalty",  label: "Loyalty" },
  ];

  return (
    <div className="cp-page">
      <div className="cp-page-header">
        <div>
          <h1 className="cp-page-title">Billing &amp; Invoices</h1>
          <p className="cp-page-sub">{invoices.length} invoices · {credits.length} pending credits</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, marginBottom: 20, borderBottom: "2px solid var(--border)" }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "8px 18px", border: "none", background: "none", cursor: "pointer",
              fontWeight: tab === t.key ? 700 : 400, fontFamily: "inherit", fontSize: ".84rem",
              borderBottom: tab === t.key ? "2px solid var(--primary)" : "2px solid transparent",
              color: tab === t.key ? "var(--primary)" : "var(--text)",
              marginBottom: -2,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── INVOICES TAB ── */}
      {tab === "invoices" && (
        <div className="two-col">
          <div>
            <div className="search-bar" style={{ marginBottom: 12 }}>
              <input placeholder="Search by customer or invoice #..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Invoice #</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th><th>Email</th></tr>
              </thead>
              <tbody>
                {filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((inv) => (
                  <tr key={inv.id} className={selected?.id === inv.id ? "row-selected" : ""} onClick={() => setSelected(inv)} style={{ cursor: "pointer" }}>
                    <td><strong>{inv.invoiceNumber}</strong></td>
                    <td>{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                    <td>{inv.customerName}</td>
                    <td><strong>£{inv.totalAmount.toFixed(2)}</strong></td>
                    <td><span className={`badge badge-${inv.paymentStatus.toLowerCase()}`}>{inv.paymentStatus}</span></td>
                    <td onClick={(e) => e.stopPropagation()}>
                      {inv.emailSent
                        ? <span style={{ color: "var(--ok-tx)", fontSize: ".78rem" }}>Sent</span>
                        : <button className="btn btn-secondary btn-sm" onClick={() => handleSendEmail(inv.id)}>Send</button>}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={6} className="empty-msg">No invoices found.</td></tr>}
              </tbody>
            </table>
            </div>
            <Pagination page={page} total={filtered.length} pageSize={PAGE_SIZE} onChange={setPage} />
          </div>

          {/* Invoice preview panel */}
          {selected && (
            <div className="detail-panel" ref={printRef}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <h3>{selected.invoiceNumber}</h3>
                <button className="mv-close-btn" onClick={() => setSelected(null)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: ".82rem", marginBottom: 12 }}>
                <div><strong>Date:</strong> {new Date(selected.invoiceDate).toLocaleDateString()}</div>
                <div><strong>Customer:</strong> {selected.customerName}</div>
                <div><strong>Email:</strong> {selected.customerEmail}</div>
                <div><strong>Order #:</strong> {selected.orderId}</div>
                <div>
                  <strong>Status:</strong>{" "}
                  <span className={`badge badge-${selected.paymentStatus.toLowerCase()}`}>{selected.paymentStatus}</span>
                </div>
              </div>

              <table className="data-table">
                <thead><tr><th>Item</th><th>Qty</th><th>Unit</th><th>Sub</th></tr></thead>
                <tbody>
                  {selected.lineItems.map((li, i) => (
                    <tr key={i}>
                      <td>{li.productName}</td>
                      <td>{li.quantity}</td>
                      <td>£{li.unitPrice.toFixed(2)}</td>
                      <td>£{li.subtotal.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ textAlign: "right", lineHeight: 1.8, fontSize: ".82rem", marginTop: 10, padding: "8px 0", borderTop: "1px solid var(--border)" }}>
                <div>Subtotal: £{selected.subTotal.toFixed(2)}</div>
                {selected.discountAmount > 0 && <div style={{ color: "var(--ok-tx)" }}>Discount: −£{selected.discountAmount.toFixed(2)}</div>}
                {selected.taxAmount > 0 && <div>Tax: +£{selected.taxAmount.toFixed(2)}</div>}
                <div style={{ fontWeight: 700, fontSize: ".92rem" }}>Total: £{selected.totalAmount.toFixed(2)}</div>
              </div>

              {selected.creditAmount > 0 && (
                <div style={{ marginTop: 8, padding: "8px 10px", background: "var(--warn-bg)", color: "var(--warn-tx)", borderRadius: "var(--radius)", fontSize: ".8rem" }}>
                  Credit Owed: Rs.{selected.creditAmount.toFixed(2)}
                  {selected.creditDueDate && <> &mdash; Due: {new Date(selected.creditDueDate).toLocaleDateString()}</>}
                </div>
              )}

              <div style={{ fontSize: ".78rem", color: "var(--muted)", marginTop: 8 }}>
                Points Earned: +{selected.loyaltyPointsEarned} | Used: -{selected.loyaltyPointsUsed}
              </div>
              {selected.notes && <p style={{ marginTop: 8, fontStyle: "italic", fontSize: ".8rem", color: "var(--muted)" }}>{selected.notes}</p>}

              <div style={{ borderTop: "1px solid var(--border)", marginTop: 12, paddingTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                {!selected.emailSent && (
                  <button className="btn btn-primary btn-sm" onClick={() => handleSendEmail(selected.id)}>Send Invoice Email</button>
                )}
                {selected.emailSent && (
                  <p style={{ color: "var(--ok-tx)", fontSize: ".78rem" }}>Email sent{selected.emailSentAt ? ` on ${new Date(selected.emailSentAt).toLocaleDateString()}` : ""}</p>
                )}
                {selected.paymentStatus !== "Paid" && <EsewaPayButton invoiceId={selected.id} amount={selected.totalAmount} />}
                <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>Print</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── CREATE INVOICE TAB ── */}
      {tab === "create" && (
        <div className="cp-form-card" style={{ maxWidth: 680 }}>
          <div className="cp-form-header">
            <h2>Generate Invoice from Order</h2>
          </div>
          <form onSubmit={handleCreate} style={{ padding: "16px 20px" }}>
            <div className="form-group">
              <label>Select Order <span className="req">*</span></label>
              <select value={form.orderId} onChange={(e) => handleOrderSelect(e.target.value)} required>
                <option value="">— Select an order —</option>
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>#{o.id} — {o.customer.firstName} {o.customer.lastName} ({o.status})</option>
                ))}
              </select>
            </div>

            {selectedOrder && (
              <div style={{ background: "var(--bg)", padding: 12, borderRadius: "var(--radius)", border: "1px solid var(--border)", marginBottom: 12 }}>
                <div style={{ fontSize: ".78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".4px", color: "var(--muted)", marginBottom: 8 }}>Order Summary</div>
                {selectedOrder.orderItems.map((i, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: ".82rem" }}>
                    <span>{i.productName} × {i.quantity}</span>
                    <span>£{(i.quantity * i.unitPrice).toFixed(2)}</span>
                  </div>
                ))}
                <div style={{ borderTop: "1px solid var(--border)", marginTop: 6, paddingTop: 6, fontWeight: 700, fontSize: ".84rem" }}>
                  Subtotal: £{subTotal.toFixed(2)}
                </div>
                {customerLoyalty && (
                  <div style={{ marginTop: 6, fontSize: ".78rem", color: "var(--muted)" }}>
                    Loyalty: <strong style={{ color: tierColor(customerLoyalty.tier) }}>{customerLoyalty.tier}</strong> &mdash; {customerLoyalty.availablePoints} pts available
                  </div>
                )}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label>Discount (£)</label>
                <input type="number" min="0" step="0.01" value={form.discountAmount} onChange={(e) => setForm((p) => ({ ...p, discountAmount: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Tax (£)</label>
                <input type="number" min="0" step="0.01" value={form.taxAmount} onChange={(e) => setForm((p) => ({ ...p, taxAmount: e.target.value }))} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Loyalty Points to Use</label>
                <input type="number" min="0" max={customerLoyalty?.availablePoints ?? 0} value={form.loyaltyPointsUsed} onChange={(e) => setForm((p) => ({ ...p, loyaltyPointsUsed: e.target.value }))} />
                <small style={{ color: "var(--muted)", fontSize: ".74rem" }}>1 pt = £0.01 discount</small>
              </div>
              <div className="form-group">
                <label>Payment Status</label>
                <select value={form.paymentStatus} onChange={(e) => setForm((p) => ({ ...p, paymentStatus: e.target.value }))}>
                  <option value="Paid">Paid</option>
                  <option value="Credit">Credit</option>
                  <option value="Partial">Partial</option>
                </select>
              </div>
            </div>

            {(form.paymentStatus === "Credit" || form.paymentStatus === "Partial") && (
              <div className="form-row">
                <div className="form-group">
                  <label>Credit Amount (£)</label>
                  <input type="number" min="0" step="0.01" value={form.creditAmount} onChange={(e) => setForm((p) => ({ ...p, creditAmount: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Credit Due Date</label>
                  <input type="date" value={form.creditDueDate} onChange={(e) => setForm((p) => ({ ...p, creditDueDate: e.target.value }))} />
                </div>
              </div>
            )}

            <div className="form-group">
              <label>Notes</label>
              <textarea value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} rows={2} style={{ width: "100%", padding: "7px 9px", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontFamily: "inherit", fontSize: ".84rem", background: "var(--surface)", color: "var(--text)", resize: "vertical" }} />
            </div>

            {selectedOrder && (
              <div style={{ background: "var(--sky)", padding: "10px 14px", borderRadius: "var(--radius)", border: "1px solid #bfdbfe", marginBottom: 12, textAlign: "right", fontSize: ".82rem" }}>
                <div>Subtotal: £{subTotal.toFixed(2)}</div>
                <div style={{ color: "var(--ok-tx)" }}>Discount: −£{totalDiscount.toFixed(2)}</div>
                <div>Tax: +£{parseFloat(form.taxAmount || "0").toFixed(2)}</div>
                <div style={{ fontWeight: 700, fontSize: ".9rem" }}>Total: £{total.toFixed(2)}</div>
                <div style={{ fontSize: ".74rem", color: "var(--muted)" }}>Points to earn: +{Math.floor(total)}</div>              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={!form.orderId}>Generate Invoice</button>
              <button type="button" className="btn btn-secondary" onClick={() => setTab("invoices")}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ── CREDITS TAB ── */}
      {tab === "credits" && (
        <div>
          {credits.length === 0 ? (
            <div className="cp-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".25"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <p>No pending credits.</p>
            </div>
          ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Invoice #</th><th>Customer</th><th>Credit Owed</th><th>Due Date</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {credits.map((c) => (
                  <tr key={c.invoiceId}>
                    <td><strong>{c.invoiceNumber}</strong></td>
                    <td>{c.customerName}</td>
                    <td className="text-danger">£{c.creditAmount.toFixed(2)}</td>
                    <td>{c.creditDueDate ? new Date(c.creditDueDate).toLocaleDateString() : "—"}</td>
                    <td><span className={`badge badge-${c.isOverdue ? "cancelled" : "pending"}`}>{c.isOverdue ? "Overdue" : "Pending"}</span></td>
                    <td><button className="btn btn-primary btn-sm" onClick={() => handleSettleCredit(c.invoiceId)}>Settle</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>
      )}

      {/* ── LOYALTY TAB ── */}
      {tab === "loyalty" && (
        <div>
          <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Customer</th><th>Tier</th><th>Total Points</th><th>Available</th><th>Discount</th></tr>
            </thead>
            <tbody>
              {loyalty.map((la) => (
                <tr key={la.customerId}>
                  <td>{la.customerName}</td>
                  <td>
                  <span style={{ fontWeight: 700, color: tierColor(la.tier) }}>
                      {la.tier}
                    </span>
                  </td>
                  <td>{la.totalPoints}</td>
                  <td>{la.availablePoints}</td>
                  <td>{la.discountPercent > 0 ? `${la.discountPercent}%` : "—"}</td>
                </tr>
              ))}
              {loyalty.length === 0 && <tr><td colSpan={5} className="empty-msg">No loyalty accounts yet.</td></tr>}
            </tbody>
          </table>
          </div>
          <div style={{ marginTop: 14, padding: "10px 14px", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: ".78rem", color: "var(--muted)" }}>
            <strong>Tiers:</strong> Bronze (0-499 pts) | Silver (500-1999 pts, 5% off) | Gold (2000+ pts, 10% off) &nbsp;|&nbsp; 1 pt per Rs.1 spent &middot; 100 pts = Rs.1 discount
          </div>
        </div>
      )}
    </div>
  );
}
