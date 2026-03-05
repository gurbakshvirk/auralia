import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const token = localStorage.getItem("token");

  const fetchOrders = () => {
    if (!token) return;

    axios
      .get(`${import.meta.env.VITE_API_URL}/api/orders/myorders`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setOrders(res.data.orders))
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const cancelOrder = async (orderId) => {
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/orders/cancel/${orderId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchOrders();
    } catch (err) {
      console.log(err);
      alert("Failed to cancel order");
    }
  };

  if (!orders.length) return <p className="text-center my-5">No orders yet!</p>;

  return (
    <div className="container my-5">
      <h2 className="mb-4">My Orders</h2>
      {orders.map((order) => (
        <div key={order._id} className="card mb-3 shadow-sm p-3">
          <h5>Order ID: {order._id}</h5>
          <p>Status: <strong>{order.status}</strong></p>
          <p>Delivery Status: <strong>{order.deliveryStatus}</strong></p>
          <p>Payment Method: <strong>{order.payment.method}</strong></p>
          <p>Payment Status: <strong>{order.payment.status}</strong></p>
          <p>Total Amount: <strong>₹{order.totalAmount}</strong></p>
          <p>Ordered on: {new Date(order.createdAt).toLocaleString()}</p>

          <h6>Items:</h6>
          <div className="row">
            {order.items.map((item) => (
              <div key={item.product._id} className="col-md-4 mb-2">
                <div className="card p-2">
                  <img
                    src={`${import.meta.env.VITE_API_URL}${item.product.images[0]}`}
                    alt={item.product.name}
                    className="img-fluid"
                  />
                  <p>{item.product.name}</p>
                  <p>₹{item.price} x {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          <h6>Shipping Address:</h6>
          <p>
            {order.shippingAddress.fullName}, {order.shippingAddress.phone} <br/>
            {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, {order.shippingAddress.state}, {order.shippingAddress.zipCode}
          </p>

          {order.status === "Pending" && (
            <button
              className="btn btn-danger mt-2"
              onClick={() => cancelOrder(order._id)}
            >
              Cancel Order
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
