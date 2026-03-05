// import "./CategoryProducts.css";
// import { useParams, useNavigate } from "react-router-dom";
// import axios from "axios";
// import { useEffect, useState } from "react";

// export default function CategoryProducts() {
//   const { slug } = useParams();
//   const navigate = useNavigate();

//   const [products, setProducts] = useState([]);
//   const [categoryName, setCategoryName] = useState("");
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchCategoryProducts = async () => {
//       try {
//         setLoading(true);

//         const catRes = await axios.get(
//           `${import.meta.env.VITE_API_URL}/api/categories`
//         );
//         const category = catRes.data.find((c) => c.slug === slug);
//         setCategoryName(category ? category.name : slug);

//         const res = await axios.get(
//           `${import.meta.env.VITE_API_URL}/api/products/category/${slug}`
//         );

//         setProducts(res.data || []);
//       } catch (err) {
//         console.log(err);
//         setProducts([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCategoryProducts();
//   }, [slug]);

//   if (loading) return <p className="ap-loading">Loading...</p>;

//   return (
//     <section className="products-page">
//       <h2 className="products-title">{categoryName}</h2>

//       <div className="products-grid">
//         {products.length > 0 ? (
//           products.map((product) => (
//             <div key={product._id} className="product-card">

//               {/* IMAGE */}
//               <div className="product-image">
//                 <img
//                   src={`${import.meta.env.VITE_API_URL}${product.images[0]}`}
//                   alt={product.name}
//                 />

//                 {/* STOCK BADGE */}
//                 <span
//                   className={`stock-badge ${
//                     product.stock > 0 ? "in" : "out"
//                   }`}
//                 >
//                   {product.stock > 0 ? "In Stock" : "Out of Stock"}
//                 </span>
//               </div>

//               {/* TEXT */}
//               <div className="product-name">
//                 <h4>{product.name}</h4>
//                 <p className="product-price">₹{product.price}</p>
//               </div>

//               {/* BUTTONS (same as AllProducts) */}
//               <div className="product-actions">
//                 <button
//                   className="view-btn"
//                   onClick={() => navigate(`/product/${product._id}`)}
//                 >
//                   View Details
//                 </button>

//                 <button
//                   className="cart-btn"
//                   disabled={product.stock <= 0}
//                 >
//                   Add to Cart
//                 </button>
//               </div>
//             </div>
//           ))
//         ) : (
//           <p className="ap-empty">No products found</p>
//         )}
//       </div>
//     </section>
//   );
// }


import "./CategoryProducts.css";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useEffect, useState, useContext } from "react";
import { useWishlist } from "../../context/WishlistContext.jsx";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { CartContext } from "../../context/CartContext.jsx";


export default function CategoryProducts() {
    const { addToast } = useToast();
  
  const { slug } = useParams();
  const navigate = useNavigate();
    const { addToCart } = useContext(CartContext);
  

  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);

  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { user } = useContext(AuthContext);

  const API = import.meta.env.VITE_API_URL;

  // Convert relative → absolute
  const getImageUrl = (url = "") =>
    url?.startsWith("http") ? url : `${API}${url}`;

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        setLoading(true);

        // fetch categories
        const catRes = await axios.get(`${API}/api/categories`);
        const category = catRes.data.find((c) => c.slug === slug);
        setCategoryName(category ? category.name : slug);

        // fetch products by category
        const res = await axios.get(`${API}/api/products/category/${slug}`);
        setProducts(res.data || []);
      } catch (err) {
        console.log(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
  }, [slug, API]);

  const handleWishlistToggle = (productId, isWishlisted) => {
    if (!user) return addToast("Please login to use wishlist", "error");
    
    // alert("Please login to use wishlist");
    isWishlisted
      ? removeFromWishlist(productId)
      : addToWishlist(productId);
  };


  
  const handleAddToCart = (productId) => {
    if (!user) return addToast("Please login to add to cart", "error");
        // alert("Please login to add to cart");
    addToCart(productId);
  };

  const isWishlisted = (id) =>
    wishlist.some((p) => p._id?.toString() === id.toString());

  if (loading) return <p className="ap-loading">Loading...</p>;

  return (
    <section className="products-page">
      <h2 className="products-title">{categoryName}</h2>

      <div className="products-grid">
        {products.length > 0 ? (
          products.map((product) => {
            const wishlisted = isWishlisted(product._id);

            return (
              <div key={product._id} className="product-card">

                {/* Wishlist Icon */}
                <div
                  className="wishlist-iconn"
                  onClick={() =>
                    handleWishlistToggle(product._id, wishlisted)
                  }
                >
                  {wishlisted ? "❤️" : "🤍"}
                </div>

                {/* IMAGE */}
                <div className="product-image">
                  <img
                    src={
                      product.images?.length
                        ? getImageUrl(product.images[0])
                        : "/placeholder.png"
                    }
                    alt={product.name}
                  />

                  {/* STOCK BADGE */}
                  <span
                    className={`stock-badge ${
                      product.stock > 0 ? "in" : "out"
                    }`}
                  >
                    {product.stock > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </div>

                {/* TEXT */}
                <div className="product-name">
                  <h4>{product.name}</h4>
                  <p className="product-price">₹{product.price}</p>
                </div>

                {/* BUTTONS */}
                <div className="product-actions">
                  <button
                    className="view-btn"
                    onClick={() =>
                      navigate(`/product/${product._id}`)
                    }
                  >
                    View Details
                  </button>

                  <button
                    className="cart-btn"
                     onClick={() => handleAddToCart(product._id)}
                    disabled={product.stock <= 0}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <p className="ap-empty">No products found</p>
        )}
      </div>
    </section>
  );
}
