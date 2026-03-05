import React, { useEffect, useState } from "react";
import axios from "axios";
import "./OrdersOverview.css";

export default function OrdersOverview() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      if (!token) {
        setError("You must be logged in to view orders");
        setLoading(false);
        return;
      }

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/adminOrders`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOrders(res.data.orders || []);
      setLoading(false);
    } catch (err) {
      console.error("Error loading orders:", err);
      setError("Failed to load orders");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      const token = localStorage.getItem("token");

      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/adminOrders/status/${orderId}`,
        { deliveryStatus: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId
            ? {
                ...order,
                deliveryStatus: newStatus,
                status: newStatus === "Delivered" ? "Completed" : order.status,
              }
            : order
        )
      );

      setUpdatingId(null);
    } catch (err) {
      console.error("Status update failed", err);
      setUpdatingId(null);
    }
  };

  // Summary
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "Completed").length;
  const cancelledOrders = orders.filter((o) => o.status === "Cancelled").length;

  if (loading) return <p>Loading orders...</p>;
  if (error) return <p className="text-danger">{error}</p>;

  return (
    <div className="container my-4">
      <h2 className="mb-4"style={{color: 'white'}}>Admin Orders Overview</h2>

      <div className="row orders-summary mb-4">
        {[
          ["Total Orders", totalOrders],
          ["Pending", pendingOrders],
          ["Delivered", deliveredOrders],
          ["Cancelled", cancelledOrders],
        ].map(([label, value]) => (
          <div className="col-6 col-md-3" key={label}>
            <div className="card text-center shadow-sm">
              <div className="card-body">
                <h5>{label}</h5>
                <h3>{value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card shadow-sm">
        <div className="card-body orders-table-wrapper">
          <table className="table table-striped align-middle orders-table">
            <thead className="table-dark">
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Delivery</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order._id}</td>
                  <td>{order.customerName || order.user?.name || "N/A"}</td>
                  <td>
                    {order.items.map((item, idx) => (
                      <div key={idx}>
                        {item.product?.name || "Product"} × {item.quantity}
                        <br />
                        <small className="text-muted">
                          ₹{item.price.toLocaleString()} each
                        </small>
                      </div>
                    ))}
                  </td>
                  <td>
                    <strong>
                      ₹{order.pricing?.grandTotal ?? order.totalAmount}
                    </strong>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        order.status === "Pending"
                          ? "bg-warning"
                          : order.status === "Completed"
                          ? "bg-success"
                          : "bg-danger"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td>
                    {updatingId === order._id ? (
                      "Updating..."
                    ) : (
                      <select
                        className="form-select form-select-sm"
                        value={order.deliveryStatus || "Processing"}
                        onChange={(e) =>
                          handleStatusChange(order._id, e.target.value)
                        }
                      >
                        <option value="Processing">Processing</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    )}
                  </td>
                  <td>{new Date(order.createdAt).toLocaleString()}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() =>
                        handleStatusChange(order._id, "Delivered")
                      }
                    >
                      Mark Delivered
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
