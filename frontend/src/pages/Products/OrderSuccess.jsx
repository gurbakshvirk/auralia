import React from "react";
import { Link } from "react-router-dom";
import "./OrderSuccess.css";

export default function OrderSuccess() {
  return (
    <div className="order-success-wrapper">
      <div className="container">
        <div className="order-success-card">
          <div className="success-icon">✓</div>

          <h2>Order Placed Successfully</h2>
          <p>
            Thank you for your order!  
            We’ve received it and will start processing it shortly.
          </p>

          <div className="success-actions">
            <Link to="/myorders" className="btn-primary">
              View My Orders
            </Link>

            <Link to="/" className="btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
