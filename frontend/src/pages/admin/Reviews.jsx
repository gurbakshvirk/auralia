import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Reviews.css";
import { useToast } from "../../context/ToastContext";


const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
    const { addToast } = useToast();
  

  useEffect(() => {
    fetchReviews();
    markAsRead();  
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/reviews`);
      setReviews(res.data);
    } catch (err) {
      console.error("Error fetching reviews:", err);
      alert("Failed to fetch reviews.");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async () => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/api/reviews/mark-read`);
    } catch (err) {
      console.error("Failed to mark reviews as read:", err);
    }
  };

  const toggleApprove = async (reviewId) => {
  try {
    const res = await axios.put(
      `${import.meta.env.VITE_API_URL}/api/reviews/${reviewId}/approve`
    );

    if (res.data.success) {

      if (res.data.status === "approved") {
        addToast("Review approved successfully!", "success");
      } else {
        addToast("Review moved back to pending!", "info");
      }

      fetchReviews();
    }

  } catch (err) {
    console.error("Approve/reject failed:", err);
    // alert("Failed to update review status.");
    addToast("Failed to update review status.", "error");
  }
};

  if (loading) {
    return <h3 style={{ color: "white" }}>Loading reviews...</h3>;
  }

  return (
    <div>
      <h1 style={{ color: "white", marginBottom: "20px" }}>
        Product Reviews & Ratings
      </h1>

      {reviews.length === 0 ? (
        <p style={{ color: "white" }}>No reviews found.</p>
      ) : (
        <div className="reviews-table-wrapper">
          <table className="table table-dark table-striped reviews-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Product</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {reviews.map((review) => (
                <tr key={review._id}>
                  <td>{review.user?.name || "N/A"}</td>
                  <td>{review.product?.name || "N/A"}</td>
                  <td>⭐ {review.rating}</td>
                  <td>{review.comment}</td>
                  <td>
                    {review.status === "approved" ? (
                      <span className="badge bg-success">Approved</span>
                    ) : (
                      <span className="badge bg-warning text-dark">Pending</span>
                    )}
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${
                        review.status === "approved"
                          ? "btn-danger"
                          : "btn-success"
                      }`}
                      onClick={() => toggleApprove(review._id)}
                    >
                      {review.status === "approved" ? "Reject" : "Approve"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Reviews;
