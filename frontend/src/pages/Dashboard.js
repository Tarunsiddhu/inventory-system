import React, { useEffect, useState } from "react";
import { getDashboard } from "../utils/api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard()
      .then(setStats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-text">Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your inventory and orders</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value accent">{stats.total_products}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Customers</div>
          <div className="stat-value" style={{ color: "var(--info)" }}>{stats.total_customers}</div>
        </div>
        <div className="stat-card orange">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value" style={{ color: "var(--warning)" }}>{stats.total_orders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Revenue</div>
          <div className="stat-value accent">
            ₹{stats.total_revenue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Low Stock Alert</span>
          <span className="badge badge-warning">{stats.low_stock_products.length} items</span>
        </div>
        {stats.low_stock_products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">✓</div>
            <div className="empty-state-text">All products are well-stocked</div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.low_stock_products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td className="mono-cell">{p.sku}</td>
                  <td className="mono-cell">{p.quantity}</td>
                  <td>
                    <span className={`badge ${p.quantity === 0 ? "badge-danger" : "badge-warning"}`}>
                      {p.quantity === 0 ? "OUT OF STOCK" : "LOW STOCK"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
