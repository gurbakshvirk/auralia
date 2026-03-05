import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";

const SearchResults = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [sort, setSort] = useState("");
  const [category, setCategory] = useState("");

  const query = new URLSearchParams(useLocation().search).get("query");
  const API = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (query) fetchProducts();
  }, [query, sort, category]);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/categories`);
      setCategories(res.data);
    } catch (err) {
      console.error("Category fetch error:", err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`, {
        params: {
          search: query,
          sort,
          category,
        },
      });

      setProducts(res.data.products || []);
    } catch (err) {
      console.error("Search fetch error:", err);
    }
  };

  return (
    <div className="container mt-4">

      <h4 className="mb-4">
        Search results for: <strong>{query}</strong>
      </h4>

      <div className="d-flex gap-3 mb-4 flex-wrap">

        <select
          className="form-select"
          style={{ maxWidth: "250px" }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories?.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ maxWidth: "250px" }}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">Sort by</option>
          <option value="price_low_high">Price: Low → High</option>
          <option value="price_high_low">Price: High → Low</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      {products.length === 0 && (
        <p>No products found.</p>
      )}

      <div className="row">
        {products.map((p) => (
          <div className="col-md-3 mb-3" key={p._id}>
            <div className="card h-100 shadow-sm">
              <img
                src={p.images?.[0]}
                alt={p.name}
                className="card-img-top"
                style={{ objectFit: "cover", height: "220px" }}
              />
              <div className="card-body">
                <h6 className="card-title">{p.name}</h6>
                <p className="fw-bold mb-0">₹{p.price}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default SearchResults;
