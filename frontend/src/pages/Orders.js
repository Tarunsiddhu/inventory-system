import React, { useEffect, useState } from "react";
import { getOrders, getOrder, createOrder, deleteOrder, getCustomers, getProducts } from "../utils/api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);
  const [customerId, setCustomerId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getOrders(), getCustomers(), getProducts()])
      .then(([o, c, p]) => { setOrders(o); setCustomers(c); setProducts(p); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setItems([{ product_id: "", quantity: 1 }]);
    setCustomerId("");
    setError("");
    setShowCreate(true);
  };

  const closeCreate = () => { setShowCreate(false); setError(""); };

  const openDetail = async (id) => {
    try {
      const o = await getOrder(id);
      setShowDetail(o);
    } catch (err) {
      setError(err.message);
    }
  };

  const addItem = () => setItems([...items, { product_id: "", quantity: 1 }]);

  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

  const updateItem = (i, field, value) => {
    const copy = [...items];
    copy[i] = { ...copy[i], [field]: value };
    setItems(copy);
  };

  const calcPreviewTotal = () => {
    return items.reduce((sum, item) => {
      const product = products.find((p) => p.id === parseInt(item.product_id));
      if (!product || !item.quantity) return sum;
      return sum + product.price * parseInt(item.quantity);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSubmitting(true);
    const validItems = items.filter((it) => it.product_id && it.quantity > 0);
    if (!customerId) { setError("Please select a customer."); setSubmitting(false); return; }
    if (validItems.length === 0) { setError("Add at least one item."); setSubmitting(false); return; }
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: validItems.map((it) => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) })),
      });
      setSuccess("Order placed successfully.");
      closeCreate();
      load();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Cancel this order? Stock will be restored.")) return;
    try {
      await deleteOrder(id);
      setSuccess("Order cancelled.");
      setShowDetail(null);
      load();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const statusBadge = (status) => {
    const map = { pending: "badge-warning", completed: "badge-success", cancelled: "badge-danger" };
    return <span className={`badge ${map[status] || "badge-info"}`}>{status.toUpperCase()}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">Create and track customer orders</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ New Order</button>
      </div>

      {error && !showCreate && !showDetail && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="loading-text">Loading orders...</div>
      ) : (
        <div className="card">
          <div className="card-header">
            <span className="card-title">All Orders</span>
            <span className="badge badge-info">{orders.length}</span>
          </div>
          {orders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">◇</div>
              <div className="empty-state-text">No orders yet. Place your first order.</div>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="mono-cell">#{o.id.toString().padStart(4, "0")}</td>
                    <td style={{ fontWeight: 500 }}>{o.customer?.name || `Customer #${o.customer_id}`}</td>
                    <td className="mono-cell">{o.items?.length || 0} item(s)</td>
                    <td className="mono-cell text-accent">
                      ₹{parseFloat(o.total_amount).toFixed(2)}
                    </td>
                    <td>{statusBadge(o.status)}</td>
                    <td className="mono-cell text-dim">
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-sm" onClick={() => openDetail(o.id)}>View</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>Cancel</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Create Order Modal */}
      {showCreate && (
        <div className="modal-backdrop" onClick={closeCreate}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">New Order</span>
              <button className="modal-close" onClick={closeCreate}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label className="form-label">Customer *</label>
                  <select className="form-select" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
                    <option value="">— Select customer —</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Order Items *</label>
                  {items.map((item, i) => (
                    <div className="order-item-row" key={i}>
                      <select
                        className="form-select"
                        value={item.product_id}
                        onChange={(e) => updateItem(i, "product_id", e.target.value)}
                        required
                      >
                        <option value="">— Product —</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                            {p.name} (₹{parseFloat(p.price).toFixed(2)}) — Stock: {p.quantity}
                          </option>
                        ))}
                      </select>
                      <input
                        className="form-input"
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => updateItem(i, "quantity", e.target.value)}
                        required
                      />
                      {items.length > 1 && (
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(i)}>✕</button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="btn btn-ghost btn-sm mt-4" onClick={addItem}>+ Add Item</button>
                </div>

                {calcPreviewTotal() > 0 && (
                  <div style={{ padding: "12px 16px", background: "var(--bg)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 12, color: "var(--text-dim)", marginBottom: 4 }}>ESTIMATED TOTAL</div>
                    <div style={{ fontFamily: "var(--mono)", fontSize: 20, color: "var(--accent)" }}>
                      ₹{calcPreviewTotal().toFixed(2)}
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={closeCreate}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Placing..." : "Place Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {showDetail && (
        <div className="modal-backdrop" onClick={() => setShowDetail(null)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Order #{showDetail.id.toString().padStart(4, "0")}</span>
              <button className="modal-close" onClick={() => setShowDetail(null)}>×</button>
            </div>
            <div className="modal-body">
              <table className="order-detail-table" style={{ width: "100%", marginBottom: 20 }}>
                <tbody>
                  <tr>
                    <td>Customer</td>
                    <td style={{ fontWeight: 500 }}>{showDetail.customer?.name}</td>
                  </tr>
                  <tr>
                    <td>Email</td>
                    <td className="mono-cell">{showDetail.customer?.email}</td>
                  </tr>
                  <tr>
                    <td>Status</td>
                    <td>{statusBadge(showDetail.status)}</td>
                  </tr>
                  <tr>
                    <td>Date</td>
                    <td className="mono-cell">{new Date(showDetail.created_at).toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
                <div className="form-label" style={{ marginBottom: 10 }}>Items</div>
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showDetail.items.map((item) => (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 500 }}>{item.product?.name || `Product #${item.product_id}`}</td>
                        <td className="mono-cell">{item.quantity}</td>
                        <td className="mono-cell">₹{parseFloat(item.unit_price).toFixed(2)}</td>
                        <td className="mono-cell text-accent">
                          ₹{(item.quantity * item.unit_price).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: 16, padding: "12px 16px", background: "var(--bg)", borderRadius: "var(--radius)", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--text-dim)" }}>TOTAL AMOUNT</span>
                <span style={{ fontFamily: "var(--mono)", fontSize: 22, color: "var(--accent)" }}>
                  ₹{parseFloat(showDetail.total_amount).toFixed(2)}
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowDetail(null)}>Close</button>
              <button className="btn btn-danger" onClick={() => handleDelete(showDetail.id)}>Cancel Order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
