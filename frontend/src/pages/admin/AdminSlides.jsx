import React, { useState, useEffect } from "react";
import axios from "axios";
import "./AdminSlides.css"; 
import { useToast } from "../../context/ToastContext.jsx";



const AdminSlides = () => {
  const [slides, setSlides] = useState([]);
  const [newSlide, setNewSlide] = useState({ title: "", image: null });
  const [loading, setLoading] = useState(false);


  const { addToast } = useToast();

  const token = localStorage.getItem("token");

  const fetchSlides = async () => {
    try {
      const res = await axios.get(
        `${process.env.REACT_APP_API_URL}/api/slides`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSlides(res.data);
    } catch (err) {
      console.error("Fetch slides error:", err);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const handleAddSlide = async () => {
    if (!newSlide.title || !newSlide.image)
      addToast("Title and Image are required", "");

    const formData = new FormData();
    formData.append("title", newSlide.title);
    formData.append("image", newSlide.image);



    try {
      setLoading(true);
      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/slides`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }

      );

      setNewSlide({ title: "", image: null });
      addToast("Slide added", "success");

      await fetchSlides();


    } catch (err) {
      console.error("Add slide error:", err);
      addToast("Failed to upload slide", "error");


    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlide = async (id) => {
    if (!window.confirm("Delete this slide?")) return;

    try {
      await axios.delete(
        `${process.env.REACT_APP_API_URL}/api/slides/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
        
      );
      addToast(" Slide Deleted", "error");

      await fetchSlides();
    } catch (err) {
      console.error("Delete slide error:", err);
    }
  };

  return (
    <div className="slides-container">
      <h2 className="slides-heading">Slides & Banners</h2>

      <div className="slide-form">
        <input
          type="text"
          placeholder="Slide Title"
          value={newSlide.title}
          onChange={(e) =>
            setNewSlide({ ...newSlide, title: e.target.value })
          }
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) =>
            setNewSlide({ ...newSlide, image: e.target.files[0] })
          }
        />

        <button onClick={handleAddSlide} disabled={loading}>
          {loading ? "Uploading..." : "Add Slide"}
        </button>
      </div>

      <div className="slides-grid">
        {slides.map((slide) => (
          <div key={slide._id} className="slide-card">
            <img
              src={
                slide.imageUrl?.startsWith("http")
                  ? slide.imageUrl
                  : `${process.env.REACT_APP_API_URL}${slide.imageUrl}`
              }
              alt={slide.title}
            />
            <p>{slide.title}</p>

            <button
              className="delete-btn"
              onClick={() => handleDeleteSlide(slide._id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminSlides;
