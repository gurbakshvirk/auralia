import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MyOrders.css";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const getImageUrl = (img) => {
    if (!img) return "/placeholder.png";

    if (img.startsWith("http")) return img;

    const path = img.startsWith("/") ? img : `/${img}`;

    return `${import.meta.env.VITE_API_URL}${path}`;
  };

  const fetchOrders = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/orders/myorders`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOrders(res.data?.orders ?? []);
    } catch (err) {
      console.error(err);
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const cancelOrder = async (orderId) => {
    if (!window.confirm("Cancel this order?")) return;

    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/orders/cancel/${orderId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      fetchOrders();
    } catch (err) {
      alert("Cancel failed");
    }
  };

  if (loading) return <p className="orders-loading">Loading orders...</p>;
  if (error) return <p className="orders-error">{error}</p>;

  return (
    <section className="orders-page">
      <h2 className="orders-title">My Orders</h2>

      {orders.length === 0 ? (
        <p className="orders-empty">You have no orders yet</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="order-card">
            <div className="order-header">
              <div>
                <h4>Order ID</h4>
                <p className="order-id">{order._id}</p>
                <small>
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleString()
                    : ""}
                </small>
              </div>

              <span className={`order-status ${order.status?.toLowerCase()}`}>
                {order.status}
              </span>
            </div>

            <div className="order-items">
              {(order.items ?? []).map((item, i) => (
                <div key={i} className="order-item">
                  <img
                    src={getImageUrl(item?.product?.images?.[0])}
                    alt={item?.product?.name ?? "Product"}
                  />

                  <div className="order-item-info">
                    <h5>{item?.product?.name ?? "Unknown Product"}</h5>
                    <p>
                      Qty {item?.quantity ?? 0} × ₹{item?.price ?? 0}
                    </p>
                  </div>

                  <div className="order-item-price">
                    ₹{(item?.quantity ?? 0) * (item?.price ?? 0)}
                  </div>
                </div>
              ))}
            </div>

            <div className="order-footer">
              <div>
                <h4>
                  Total: ₹
                  {order?.pricing?.grandTotal ??
                    order?.totalAmount ??
                    0}
                </h4>

                <p>
                  Payment: {order?.payment?.method ?? "N/A"} (
                  {order?.payment?.status ?? "Unknown"})
                </p>
              </div>

              {order.status === "Pending" && (
                <button
                  className="cancel-order-btn"
                  onClick={() => cancelOrder(order._id)}
                >
                  Cancel Order
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </section>
  );
};

export default MyOrders;
