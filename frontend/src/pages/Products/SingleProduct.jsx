import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "./SingleProduct.css";

import { CartContext } from "../../context/CartContext.jsx";
import { useWishlist } from "../../context/WishlistContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";


export default function SingleProduct() {

  // ---------- IMAGE URL HANDLER ----------
  const getImageUrl = (url) =>
    url?.startsWith("http")
      ? url
      : `${import.meta.env.VITE_API_URL}${url}`;

  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(""); 
  const [currentIndex, setCurrentIndex] = useState(0);

  const { addToCart } = useContext(CartContext);
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const [reviews, setReviews] = useState([]);
  const [newRating, setNewRating] = useState("");
  const [newComment, setNewComment] = useState("");
    const { addToast } = useToast();
  


  // ---------- FETCH PRODUCT ----------
  useEffect(() => {
    const fetchProduct = async () => {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/products/${id}`
      );
      setProduct(res.data);
      setActiveImage(res.data.images[0]);
    };
    fetchProduct();
  }, [id]);

  // ---------- FETCH REVIEWS ----------
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/reviews/product/${id}`
        );
        if (res.data.success) setReviews(res.data.reviews);
      } catch (err) {
        console.log(err);
      }
    };
    fetchReviews();
  }, [id]);

  // ---------- SUBMIT REVIEW ----------
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/reviews`,
        { productId: id, rating: newRating, comment: newComment },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      console.log(res.data);


     
        // alert("Review submitted! Awaiting admin approval.");
        addToast("Review submitted! Awaiting approval.", "success");

        setNewRating("");
        setNewComment("");
        

    } catch {
      // alert("Failed to submit review.");
      addToast("Failed to submit review.", "");
    }
  };

  // ---------- WISHLIST ----------
  const isWishlisted = wishlist.some((p) => p._id === id);

  // ---------- SLIDER ----------
  const nextImage = () => {
    setCurrentIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  useEffect(() => {
    if (product) {
      setActiveImage(product.images[currentIndex]);
    }
  }, [currentIndex, product]);


  // ---------- TOUCH SWIPE ----------
  let touchStartX = 0;

  const onTouchStart = (e) => (touchStartX = e.touches[0].clientX);

  const onTouchEnd = (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 50) nextImage();
    if (diff < -50) prevImage();
  };

  if (!product) return <p className="loading">Loading...</p>;

  return (
    <div className="page">

      {/* ================= PRODUCT ================= */}
      <section className="product">

        {/* ---------- THUMBNAILS ---------- */}
        <div className="thumbs">
          {product.images?.map((img, i) => (
            <img
              key={i}
              src={getImageUrl(img)}
              alt={product.name}
              className={activeImage === img ? "active" : ""}
              onClick={() => {
                setActiveImage(img);
                setCurrentIndex(i);
              }}
            />
          ))}
        </div>

        {/* ---------- MAIN IMAGE ---------- */}
        <div className="main-image">
          <button className="slide-btn left" onClick={prevImage}>‹</button>

          <img
            src={getImageUrl(activeImage)}
            alt={product.name}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />

          <button className="slide-btn right" onClick={nextImage}>›</button>
        </div>

        {/* ---------- INFO ---------- */}
        <div className="info">
          <h1>{product.name}</h1>

          <div className="price">₹{product.price}</div>

          <div className={`stock ${product.stock > 0 ? "in" : "out"}`}>
            <span className="dot"></span>
            {product.stock > 0 ? "In Stock" : "Out of Stock"}
          </div>

          <p className="desc">{product.description}</p>

          <div className="actions-box">

            <button
              className="btn buy primary"
              onClick={() => navigate(`/buynow/${product._id}`)}
            >
              Buy Now
            </button>

            <div className="secondary-actions">
              <button
                className="btn add"
                disabled={product.stock < 1}
                onClick={() => addToCart(product._id)}
              >
                Add To Cart
              </button>

              <button
                className="btn wishlist"
                onClick={() =>
                  isWishlisted
                    ? removeFromWishlist(product._id)
                    : addToWishlist(product._id)
                }
              >
                {isWishlisted ? "❤️ Wishlisted" : "🤍 Wishlist"}
              </button>
            </div>

          </div>
        </div>
      </section>


      {/* ================= DESCRIPTION ================= */}
      <section className="details">
        <div className="details-left">
          <h3>Description</h3>
          <p>{product.description}</p>
        </div>
      </section>


      {/* ================= REVIEWS ================= */}
      <section className="product-reviews">
        <h3>Customer Reviews</h3>

        {reviews.length ? (
          <div className="reviews-list">
            {reviews.map((r) => (
              <div key={r._id} className="review-card">
                <div className="review-header">
                  <div className="review-user">
                    <div className="avatar">
                      {r.user?.name?.charAt(0)}
                    </div>

                    <div>
                      <strong>{r.user?.name}</strong>
                      <div className="stars">
                        {"★".repeat(r.rating)}
                        {"☆".repeat(5 - r.rating)}
                      </div>
                    </div>
                  </div>

                  <span className="rating-badge">{r.rating}.0</span>
                </div>

                <p className="reviewp">{r.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No reviews yet.</p>
        )}

        {/* ---------- ADD REVIEW ---------- */}
        <div className="add-review">
          <h4>Write a Review</h4>

          <form onSubmit={handleSubmitReview}>
            <select
              value={newRating}
              onChange={(e) => setNewRating(Number(e.target.value))}
              required
            >
              <option value="">Select Rating</option>
              <option value={5}>★★★★★ Excellent</option>
              <option value={4}>★★★★☆ Very Good</option>
              <option value={3}>★★★☆☆ Good</option>
              <option value={2}>★★☆☆☆ Fair</option>
              <option value={1}>★☆☆☆☆ Poor</option>
            </select>

            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your experience"
              required
            />

            <button type="submit" className="btn primary">
              Submit Review
            </button>
          </form>
        </div>
      </section>

    </div>
  );
}
