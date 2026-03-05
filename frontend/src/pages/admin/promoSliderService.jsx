import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminPromoSlider.css";
import { useToast } from "../../context/ToastContext.jsx";

const AdminPromoSlider = () => {
  const [sliders, setSliders] = useState([]);
  const [text, setText] = useState("");
  const token = localStorage.getItem("token");
  const { addToast } = useToast();

  const API = import.meta.env.VITE_API_URL;

  const fetchSliders = async () => {
    try {
      const res = await axios.get(`${API}/api/promo-slider`);
      setSliders(res.data);
    } catch (err) {
      console.error("Fetch promo slider error:", err);
    }
  };

  useEffect(() => {
    fetchSliders();
  }, []);

  const addSlider = async () => {
    if (!text.trim()) return alert("Text required");

    try {
      await axios.post(
        `${API}/api/promo-slider`,
        { text },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      addToast("Promo Slider Added", "");

      setText("");
      fetchSliders();
    } catch (err) {
      console.error("Add promo slider error:", err);
      addToast("Failed to add promo text", "error");

    }
  };

  const deleteSlider = async (id) => {
    try {
      await axios.delete(`${API}/api/promo-slider/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      addToast("Promo text deleted", "error");

      fetchSliders();
    } catch (err) {
      console.error("Delete promo slider error:", err);
    }
  };

  return (
    <div className="promo-slider-container">
      <h2 className="promo-title">Promo Text Slider</h2>

      <div className="promo-form">
        <input
          type="text"
          placeholder="Promo text e.g. 50% OFF • Order Now"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="promo-input"
        />

        <button className="promo-add-btn" onClick={addSlider}>
          Add Promo Text
        </button>
      </div>

      <ul className="promo-list">
        {sliders.map((item) => (
          <li key={item._id} className="promo-item">
            <span>{item.text}</span>

            <button
              className="promo-delete-btn"
              onClick={() => deleteSlider(item._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminPromoSlider;
