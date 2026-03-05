import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "./AuthContext";
import { useToast } from "./ToastContext.jsx";


export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { token } = useContext(AuthContext);
  const [wishlist, setWishlist] = useState([]);

  const API_URL =  import.meta.env.VITE_API_URL;
  const loadWishlist = async () => {
    if (!token) {
      setWishlist([]);
      return;
    }

    try {
      const res = await axios.get(`${API_URL}/api/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setWishlist(res.data.products || []);
    } catch (err) {
      console.error("Load wishlist error:", err.response?.data || err.message);
    }
  };


  const { addToast } = useToast();

  const addToWishlist = async (productId) => {
    if (!token) return addToast("Please login first", "error");

    setWishlist((prev) =>
      prev.some((p) => p._id?.toString() === productId.toString())
        ? prev
        : [...prev, { _id: productId }]
    );

    try {
      const res = await axios.post(
        `${API_URL}/api/wishlist/add`,
        { productId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setWishlist(res.data.products || []);

        addToast("Item added to wishlist", "success");

    } catch (err) {
      console.error("Add wishlist error:", err.response?.data || err.message);
      loadWishlist(); 
        addToast("Unable to add to Wishlist", "error");

    }
  };

  const removeFromWishlist = async (productId) => {
  if (!token) return addToast("Please login first", "error");

  setWishlist((prev) =>
    prev.filter((p) => p._id?.toString() !== productId.toString())
  );
  addToast("Removed from wishlist", "success");

  try {
    const res = await axios.post(
      `${API_URL}/api/wishlist/remove`,
      { productId },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setWishlist(res.data.products || []);
  } catch (err) {
    console.error("Wishlist remove failed", err);
    loadWishlist(); // rollback
    addToast("Unable to remove item", "error");
  }
};

  useEffect(() => {
    loadWishlist();
  }, [token]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
