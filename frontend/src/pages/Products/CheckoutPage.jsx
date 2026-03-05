// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import "./CartCheckout.css";

// export default function CartCheckout() {
//   const navigate = useNavigate();
//   const token = localStorage.getItem("token");

//   const [addressInfo, setAddressInfo] = useState({
//     fullName: "",
//     phone: "",
//     pincode: "",
//     city: "",
//     state: "",
//     address: "",
//   });

//   const [paymentMethod, setPaymentMethod] = useState("COD");

//   // Load saved address
//   useEffect(() => {
//     if (!token) return;

//     axios
//       .get(`${import.meta.env.VITE_API_URL}/api/users/me`, {
//         headers: { Authorization: `Bearer ${token}` },
//       })
//       .then((res) => {
//         if (res.data.addressInfo) {
//           setAddressInfo(res.data.addressInfo);
//         }
//       })
//       .catch(console.log);
//   }, [token]);

//   const handleChange = (e) => {
//     setAddressInfo({ ...addressInfo, [e.target.name]: e.target.value });
//   };

//   const placeOrder = async () => {
//     try {
//       // Save address to user profile
//       await axios.put(
//         `${import.meta.env.VITE_API_URL}/api/users/save-address`,
//         addressInfo,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       // Place order
//       await axios.post(
//         `${import.meta.env.VITE_API_URL}/api/orders/cart`,
//         {
//           addressInfo,           // ✅ FIXED
//           paymentMethod: "COD",
//         },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       navigate("/order-success");
//     } catch (err) {
//       console.error("ORDER ERROR:", err.response?.data || err.message);
//       alert(err.response?.data?.message || "Order failed");
//     }

//   };


//   return (
//     <div className="checkout-wrapper">
//       <div className="container">
//         <h3 className="checkout-title">Checkout</h3>

//         <div className="checkout-card">
//           <h5 className="section-title">Delivery Details</h5>

//           <div className="row">
//             <div className="col-md-6">
//               <input
//                 name="fullName"
//                 placeholder="Full Name"
//                 value={addressInfo.fullName}
//                 onChange={handleChange}
//               />
//             </div>

//             <div className="col-md-6">
//               <input
//                 name="phone"
//                 placeholder="Phone Number"
//                 value={addressInfo.phone}
//                 onChange={handleChange}
//               />
//             </div>

//             <div className="col-md-4">
//               <input
//                 name="pincode"
//                 placeholder="Pincode"
//                 value={addressInfo.pincode}
//                 onChange={handleChange}
//               />
//             </div>

//             <div className="col-md-4">
//               <input
//                 name="city"
//                 placeholder="City"
//                 value={addressInfo.city}
//                 onChange={handleChange}
//               />
//             </div>

//             <div className="col-md-4">
//               <input
//                 name="state"
//                 placeholder="State"
//                 value={addressInfo.state}
//                 onChange={handleChange}
//               />
//             </div>

//             <div className="col-12">
//               <textarea
//                 rows="3"
//                 name="address"
//                 placeholder="Full Address"
//                 value={addressInfo.address}
//                 onChange={handleChange}
//               />
//             </div>
//           </div>

//           <h5 className="section-title mt-4">Payment Method</h5>

//           <div className="payment-box">
//             <label>
//               <input
//                 type="radio"
//                 checked={paymentMethod === "COD"}
//                 onChange={() => setPaymentMethod("COD")}
//               />
//               Cash on Delivery
//             </label>

//             <label>
//               <input
//                 type="radio"
//                 disabled
//               />
//               Online Payment (Coming Soon)
//             </label>
//           </div>

//           <button className="place-order-btn" onClick={placeOrder}>
//             Place Order
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }



import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../../context/CartContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import "./CartCheckout.css";

export default function CartCheckout() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { clearCart } = useContext(CartContext); // ✅ Get clearCart from context
  const { addToast } = useToast();

  const [addressInfo, setAddressInfo] = useState({
    fullName: "",
    phone: "",
    pincode: "",
    city: "",
    state: "",
    address: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");

  // Load saved address
  useEffect(() => {
    if (!token) return;

    axios
      .get(`${import.meta.env.VITE_API_URL}/api/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.addressInfo) setAddressInfo(res.data.addressInfo);
      })
      .catch(console.log);
  }, [token]);

  const handleChange = (e) => {
    setAddressInfo({ ...addressInfo, [e.target.name]: e.target.value });
  };

  // Place Order
  const placeOrder = async () => {
    try {
      if (!token) throw new Error("User not logged in");

      // 1️⃣ Save address to user profile
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/users/save-address`,
        addressInfo,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // 2️⃣ Place order
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/orders/cart`,
        { addressInfo, paymentMethod },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );


//       if (res.data?.success) {
//   await clearCart();
//   addToast("Order placed successfully!", "success");
//   navigate("/order-success");
// }


      if (res.status === 200 || res.status === 201) {
        // 3️⃣ Clear cart
        await clearCart(); // Frontend state + backend clear

        // 4️⃣ Show success toast
        addToast("Order placed successfully!", "success");

        // 5️⃣ Navigate to success page
        navigate("/order-success");
      }
    } catch (err) {
      console.error("ORDER ERROR:", err.response?.data || err.message);
      addToast(err.response?.data?.message || "Order failed", "error");
    }
  };

  return (
    <div className="checkout-wrapper">
      <div className="container">
        <h3 className="checkout-title">Checkout</h3>

        <div className="checkout-card">
          <h5 className="section-title">Delivery Details</h5>

          <div className="row">
            <div className="col-md-6">
              <input
                name="fullName"
                placeholder="Full Name"
                value={addressInfo.fullName}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6">
              <input
                name="phone"
                placeholder="Phone Number"
                value={addressInfo.phone}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <input
                name="pincode"
                placeholder="Pincode"
                value={addressInfo.pincode}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <input
                name="city"
                placeholder="City"
                value={addressInfo.city}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <input
                name="state"
                placeholder="State"
                value={addressInfo.state}
                onChange={handleChange}
              />
            </div>

            <div className="col-12">
              <textarea
                rows="3"
                name="address"
                placeholder="Full Address"
                value={addressInfo.address}
                onChange={handleChange}
              />
            </div>
          </div>

          <h5 className="section-title mt-4">Payment Method</h5>

          <div className="payment-box">
            <label>
              <input
                type="radio"
                checked={paymentMethod === "COD"}
                onChange={() => setPaymentMethod("COD")}
              />
              Cash on Delivery
            </label>

            <label>
              <input type="radio" disabled />
              Online Payment (Coming Soon)
            </label>
          </div>

          <button className="place-order-btn" onClick={placeOrder}>
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
}
