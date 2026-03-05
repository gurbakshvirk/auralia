import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "./BuyNow.css";

import { useToast } from "../../context/ToastContext";


const API_URL = import.meta.env.VITE_API_URL;

const getImageUrl = (url) =>
  url?.startsWith("http") ? url : `${API_URL}${url}`;


export default function BuyNow() {
  const { id } = useParams();
  const navigate = useNavigate();


  const { addToast } = useToast();


  const [product, setProduct] = useState(null);
  const [userAddress, setUserAddress] = useState({
    fullName: "",
    phone: "",
    pincode: "",
    city: "",
    state: "",
    address: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const token = localStorage.getItem("token");

  // Fetch product
  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => console.log(err));
  }, [id]);

  // Fetch saved address
  useEffect(() => {
    if (!token) return;

    axios
      .get(`${import.meta.env.VITE_API_URL}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.addressInfo) {
          setUserAddress(res.data.addressInfo);
        }
      })
      .catch((err) => console.log(err));
  }, [token]);

  const handleAddressChange = (e) => {
    setUserAddress({ ...userAddress, [e.target.name]: e.target.value });
  };

  const placeOrder = async () => {
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/users/save-address`,
        userAddress,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await axios.post(
        `${import.meta.env.VITE_API_URL}/api/orders/buynow`,
        {
          productId: id,
          quantity: 1,
          addressInfo: userAddress,
          paymentMethod,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate("/order-success");

      addToast("Ordered Successfully", "info");

    } catch (err) {
      console.log(err);
      addToast("Order failed", "error");

    }
  };

  if (!product) return <p className="text-center mt-5">Loading...</p>;

  return (
    <div className="buynow-wrapper">
      <div className="container">
        <h3 className="buynow-title">Checkout</h3>

        <div className="row g-4">
          {/* PRODUCT SUMMARY */}
          <div className="col-lg-4">
            <div className="buynow-product-card">
              <img
                src={
                  product?.images?.[0]
                    ? getImageUrl(product.images[0])
                    : "/placeholder.png"
                }
                alt={product?.name}
              />
              <div className="product-info">
                <h5>{product.name}</h5>
                <p className="price">₹{product.price}</p>
                <span
                  className={`stock ${product.stock > 0 ? "in" : "out"
                    }`}
                >
                  {product.stock > 0 ? "In Stock" : "Out of Stock"}
                </span>
              </div>
            </div>
          </div>

          {/* ADDRESS + PAYMENT */}
          <div className="col-lg-8">
            <div className="buynow-form-card">
              <h5 className="section-title">Delivery Details</h5>

              <div className="row">
                <div className="col-md-6">
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Full Name"
                    value={userAddress.fullName}
                    onChange={handleAddressChange}
                  />
                </div>
                <div className="col-md-6">
                  <input
                    type="text"
                    name="phone"
                    placeholder="Phone Number"
                    value={userAddress.phone}
                    onChange={handleAddressChange}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    name="pincode"
                    placeholder="Pincode"
                    value={userAddress.pincode}
                    onChange={handleAddressChange}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={userAddress.city}
                    onChange={handleAddressChange}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={userAddress.state}
                    onChange={handleAddressChange}
                  />
                </div>
                <div className="col-12">
                  <textarea
                    rows="3"
                    name="address"
                    placeholder="Full Address"
                    value={userAddress.address}
                    onChange={handleAddressChange}
                  />
                </div>
              </div>

              <h5 className="section-title mt-4">Payment Method</h5>

              <div className="payment-box">
                <label>
                  <input
                    type="radio"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  Cash on Delivery
                </label>

                <label>
                  <input
                    type="radio"
                    value="Online"
                    checked={paymentMethod === "Online"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  Pay Online (Coming Soon)
                </label>
              </div>

              <button className="place-order-btn" onClick={placeOrder}>
                Place Order • ₹{product.price}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
