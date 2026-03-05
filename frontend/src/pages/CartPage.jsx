
import React, { useContext, useEffect, useState } from "react";
import { CartContext } from "../context/CartContext";
import { Link } from "react-router-dom";
import "./CartPage.css";

const CartPage = () => {
  const { cartItems, updateQty, removeItem, loadCart } =
    useContext(CartContext);
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL;

  const getImageUrl = (url) =>
    url?.startsWith("http") ? url : `${API_URL}${url}`;




  useEffect(() => {
    const fetchCart = async () => {
      try {
        await loadCart();
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [loadCart]);
  const [localQty, setLocalQty] = useState({});

  const totalPrice = Array.isArray(cartItems)
    ? cartItems.reduce((total, item) => {
      const price = Number(item?.product?.price ?? 0);
      const qty = Number(item?.quantity ?? 0);
      return total + price * qty;
    }, 0)
    : 0;

  if (loading) return <p className="cart-loading">Loading cart...</p>;

  return (
    <section className="cart-page">
      <h2 className="cart-title">Your Cart</h2>

      {!Array.isArray(cartItems) || cartItems.length === 0 ? (
        <div className="cart-empty">
          <p>Your cart is empty.</p>
          <Link to="/" className="cart-btn-outline">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-card" key={item.product._id}>
                <div className="cart-image">
                  <img
                    src={
                      item.product.images?.[0]
                        ? getImageUrl(item.product.images[0])
                        : "/placeholder.png"
                    }
                    alt={item.product.name}
                  />
                </div>

                <div className="cart-info">
                  <h4>{item.product.name}</h4>

                  <p className="cart-price">
                    ₹
                    {Number(item.product.price)
                    
                      }
                  </p>

                  <div className="cart-qty">
                    <span>Qty</span>
                    <input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      value={localQty[item.product._id] ?? item.quantity}
                      onChange={(e) => {
                        const value = e.target.value;
                        setLocalQty(prev => ({
                          ...prev,
                          [item.product._id]: value
                        }));
                      }}
                      onBlur={(e) => {
                        let value = parseInt(e.target.value);

                        if (isNaN(value) || value < 1) value = 1;

                        setLocalQty(prev => ({
                          ...prev,
                          [item.product._id]: value
                        }));

                        updateQty(item.product._id, value);
                      }}
                    />


                  </div>
                </div>

                <div className="cart-actions">
                  <p className="cart-total">
                    ₹{item.product.price * item.quantity}
                  </p>

                  <button
                    className="cart-remove"
                    onClick={() => removeItem(item.product._id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Items</span>
              <span>{cartItems.length}</span>
            </div>

            <div className="summary-row total">
              <span>Total</span>
              <span>₹{totalPrice}</span>
            </div>

            <Link to="/CheckoutPage" className="cart-checkout">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};

export default CartPage;
