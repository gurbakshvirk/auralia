import { createContext, useReducer, useEffect } from "react";
import axios from "axios";
import { useToast } from "./ToastContext.jsx";


export const CartContext = createContext();




const initialState = {
  cartItems: [],
};

function cartReducer(state, action) {
  switch (action.type) {
    case "SET_CART":
      return {
        ...state,
        cartItems: Array.isArray(action.payload)
          ? action.payload.filter(item => item?.product?._id)
          : [],
      };

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(`${ import.meta.env.VITE_API_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      dispatch({
        type: "SET_CART",
        payload: res.data?.items || [],
      });

    } catch (error) {
      console.error("Cart load failed:", error);
    }
  };

  const { addToast } = useToast();

const addToCart = async (productId) => {
  if (!productId) return;

  addToast("Item added to cart", "success");

  dispatch({
    type: "SET_CART",
    payload: [
      ...state.cartItems,
      { product: { _id: productId }, quantity: 1 }
    ]
  });

  try {
    const token = localStorage.getItem("token");

    await axios.post(
      `${ import.meta.env.VITE_API_URL}/api/cart/add`,
      { productId },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    loadCart();

  } catch (err) {
    console.error(err);

    addToast("Unable to add to cart", "error");

    loadCart();
  }
};

  const updateQty = async (productId, qty) => {
    if (qty < 1) return;

    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
        `${ import.meta.env.VITE_API_URL}/api/cart/update`,
        { productId, quantity: qty },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch({
        type: "SET_CART",
        payload: res.data?.items || [],
      });

    } catch (err) {
      console.error("Update quantity error:", err);
      addToast("Failed to update quantity", "error");

    }
  };

  const removeItem = async (productId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.delete(
        `${ import.meta.env.VITE_API_URL}/api/cart/remove/${productId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch({
        type: "SET_CART",
        payload: res.data?.items || [],
      });
      addToast("Item Removed", "error");

    } catch (err) {
      console.error("Remove item error:", err);
    }
  };


  const cartCount = state.cartItems.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const clearCart = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`${ import.meta.env.VITE_API_URL}/api/cart/clear`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      dispatch({ type: "SET_CART", payload: [] });
    } catch (err) {
      console.error("Clear cart error:", err);
      addToast("Failed to clear cart", "error");
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: state.cartItems,
        loadCart,
        cartCount,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
