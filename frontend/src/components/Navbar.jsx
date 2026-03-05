
import React, { useEffect, useState, useContext, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import { WishlistContext } from "../context/WishlistContext";
import { FaShoppingCart, FaHeart } from "react-icons/fa";
import { BsSearchHeart, BsSearch } from "react-icons/bs";

import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const suggestionBox = useRef();
  const navigate = useNavigate();

  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  const { wishlist } = useContext(WishlistContext);

  const closeMenu = () => setOpen(false);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/categories`)
      .then((res) => setCategories(res.data))
      .catch(() => { });
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (suggestionBox.current && !suggestionBox.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/products/suggestions`,
          { params: { q: searchQuery } }
        );
        setSuggestions(res.data);
        setShowSuggestions(true);
      } catch { }
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?query=${searchQuery}`);
    setShowSuggestions(false);
  };

  return (


    <nav className="navbarr
               bg-white/10 backdrop-blur-[4px]
               border">

      <div className="logo">
        <Link to="/">Auralia</Link>
      </div>

    

      <ul className={`nav-list ${open ? "active" : ""}`}>
        <li>
          <Link to="/" className="nav-links" onClick={closeMenu}>
            Home
          </Link>
        </li>

        <li className="dropdown">
          <span>Categories ▾</span>
          <ul className="dropdown-menu">
            <li>
              <Link to="/AllProducts" onClick={closeMenu}>
                All Products
              </Link>
            </li>
            {categories.map((cat) => (
              <li key={cat._id}>
                <Link to={`/category/${cat.slug}`} onClick={closeMenu}>
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </li>





        {!user ? (
          <>
            <li className="dropdown guest-menu">
              <span className="user-trigger">Signup ▾</span>
              <ul className="dropdown-menu">
                <li>
                  <Link to="/register" onClick={closeMenu}>
                    Signup
                  </Link>
                </li>
                <li>
                  <Link to="/about" onClick={closeMenu}>
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" onClick={closeMenu}>
                    Contact Us
                  </Link>
                </li>
              </ul>
            </li>

            <li>
              <Link to="/login" className="nav-links" onClick={closeMenu}>
                Login
              </Link>
            </li>
          </>
        ) : (
          <>




            {user.role === "user" && (
              <li className="dropdown user-menu">
                <span className="user-trigger">
                  {user.name?.split(" ")[0] || "Account"} ▾
                </span>

                <ul className="dropdown-menu">
                  <li>
                    <Link to="/myorders" onClick={closeMenu}>
                      My Account
                    </Link>
                  </li>
                  <li>
                    <Link to="/CartPage" onClick={closeMenu}>
                      Cart{" "}
                      {cartCount > 0 && (
                        <span className="cart-badge">({cartCount})</span>
                      )}
                    </Link>
                  </li>
                  <li>
                    <Link to="/Wishlist" onClick={closeMenu}>
                      Wishlist
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" onClick={closeMenu}>
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" onClick={closeMenu}>
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        closeMenu();
                        logout();
                      }}
                      className="logout-btn"
                    >
                      Logout
                    </button>
                  </li>
                </ul>
              </li>
            )}




            {user.role === "manager" && (
              <>
                <li>
                  <Link
                    to="/ManagerDashboard"
                    className="nav-links"
                    onClick={closeMenu}
                  >
                    Manager Panel
                  </Link>
                </li>
                <li>
                  <button
                    onClick={() => {
                      closeMenu();
                      logout();
                    }}
                    className="logout-btn"
                  >
                    Logout
                  </button>
                </li></>
            )}


            {user.role === "superadmin" && (
              <>
                <li>
                  <Link
                    to="/SuperAdminDashboard"
                    className="nav-links"
                    onClick={closeMenu}
                  >
                    SuperAdmin
                  </Link>
                </li>
                <li>
                  <button
                    onClick={() => {
                      closeMenu();
                      logout();
                    }}
                    className="logout-btn"
                  >
                    Logout
                  </button>
                </li>
              </>
            )}


          </>
        )}
      </ul>
        <div className="nav-search" ref={suggestionBox}>
        <form onSubmit={handleSearchSubmit} className="search-wrapper">

          <span className="search-icon"> <BsSearch /> </span>

          <input
            type="text"
            placeholder="Search products..."
            className="search-modern"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() =>
              searchQuery && suggestions.length && setShowSuggestions(true)
            }
          />
        </form>

        {showSuggestions && suggestions.length > 0 && (
          <ul className="search-suggestion-menu">
            {suggestions.map((p) => (
              <li key={p._id}>
                <Link
                  to={`/product/${p.slug}`}
                  onClick={() => setShowSuggestions(false)}
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {showSuggestions && searchQuery && suggestions.length === 0 && (
          <ul className="search-suggestion-menu">
            <li>No products found</li>
          </ul>
        )}
      </div>


      <div className="mobile-icons">
        <Link to="/CartPage" className="icon-wrapper">
          <FaShoppingCart />
          {cartCount > 0 && (
            <span className="icon-badge">{cartCount}</span>
          )}
        </Link>

        <Link to="/Wishlist" className="icon-wrapper">
          <FaHeart />
          {wishlist?.length > 0 && (
            <span className="icon-badge">{wishlist.length}</span>
          )}
        </Link>
      </div>
      <div className="hamburger" onClick={() => setOpen(!open)}>
        <div className="lines"></div>
        <div className="lines"></div>
        <div className="lines"></div>
      </div>

    </nav>

  );
}
