import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { CartContext } from "../../context/CartContext.jsx";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useWishlist } from "../../context/WishlistContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { Link } from "react-router-dom";
import "./allProducts.css";

export default function AllProducts() {
  const { addToast } = useToast();

  const { addToCart } = useContext(CartContext);

  const [products, setProducts] = useState([]);

  const { user } = useContext(AuthContext);
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const API_URL = import.meta.env.VITE_API_URL;

  // helper — same as SingleProduct.jsx
 const getImageUrl = (url = "") => {
  if (!url) return "/placeholder.png";

  const clean = url.trim();

  // already full url → return as-is
  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    return clean;
  }

  // prepend backend only for local file paths
  if (clean.startsWith("/")) {
    return `${API_URL}${clean}`;
  }

  return `${API_URL}/${clean}`;



};
// hello
  // ==============================
  // LOAD PRODUCTS
  // ==============================
  useEffect(() => {
    axios
      .get(`${API_URL}/api/products`)
      .then((res) => setProducts(res.data.products || []))
      .catch((err) => console.error(err));
  }, [API_URL]);


  const handleAddToCart = (productId) => {
    if (!user) return addToast("Please login to add to cart", "error");
        // alert("Please login to add to cart");
    addToCart(productId);
  };

  const handleWishlistToggle = (productId, isWishlisted) => {
    if (!user) return alert("Please login to use wishlist");
    isWishlisted
      ? removeFromWishlist(productId)
      : addToWishlist(productId);
  };

  const isWishlisted = (id) =>
    wishlist.some((p) => p._id?.toString() === id.toString());


  return (
    <section className="products-page">
      <h2 className="products-title">All Products</h2>

      {products.length === 0 ? (
        <p className="no-products">No products found</p>
      ) : (
        <div className="products-grid">

          {products.map((product) => {
            const wishlisted = isWishlisted(product._id);

            return (
              <div className="product-card" key={product._id}>
                

                
                {/* Wishlist Icon */}
                <div
                  className="wishlist-icon"
                  onClick={() =>
                    handleWishlistToggle(product._id, wishlisted)
                  }
                >
                  {wishlisted ? "❤️" : "🤍"}
                </div>

                {/* Product Image */}
                <div className="product-image">
                  {product?.images?.length > 0 ? (
                    <img
                      src={getImageUrl(product.images[0])}
                      alt={product.name}
                    />
                  ) : (
                    <div className="no-image">No Image</div>
                  )}
                </div>

                {/* Product Content */}
                <h3 className="product-name">{product.name}</h3>
                <p className="product-price">₹{product.price}</p>

                {/* Buttons */}
                <Link
                  to={`/product/${product._id}`}
                  className="view-btn"
                >
                  View Details
                </Link>

                <button
                  className="cart-btn"
                  onClick={() => handleAddToCart(product._id)}
                >
                  Add to Cart
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
