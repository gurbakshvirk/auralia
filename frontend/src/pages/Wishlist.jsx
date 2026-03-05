import React from "react";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useNavigate } from "react-router-dom";
import "./Wishlist.css";

export default function Wishlist() {

  const { wishlist, removeFromWishlist } = useWishlist();
  const navigate = useNavigate();

  const getImageUrl = (url) =>
    url?.startsWith("http")
      ? url
      : `${import.meta.env.VITE_API_URL}${url}`;

  return (
    <section className="wishlist-page">
      <h2 className="wishlist-title">My Wishlist</h2>

      {(!wishlist || wishlist.length === 0) ? (
        <p className="wishlist-empty">Your wishlist is empty.</p>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map((product) => (
            <div className="wishlist-card" key={product._id}>

              <div
                className="wishlist-image"
                onClick={() => navigate(`/product/${product._id}`)}
              >
                <img
                  src={
                    product?.images?.length > 0
                      ? getImageUrl(product.images[0])
                      : "/placeholder.png"
                  }
                  alt={product?.name || "Product"}
                />
              </div>

              <div className="wishlist-info">
                <h4>{product?.name}</h4>
                <p className="wishlist-price">₹{product?.price}</p>
              </div>

              <div className="wishlist-actions">
                <button
                  className="wishlist-view"
                  onClick={() => navigate(`/product/${product._id}`)}
                >
                  View Details
                </button>

                <button
                  className="wishlist-remove"
                  onClick={() => removeFromWishlist(product._id)}
                >
                  Remove
                </button>
              </div>

            </div>
          ))}
        </div>
      )}
    </section>
  );
}
