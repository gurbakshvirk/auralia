import React, { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";

import "./Products.css";

import { useToast } from "../../context/ToastContext";


const getImageUrl = (url) =>
  url?.startsWith("http")
    ? url
    : `${import.meta.env.VITE_API_URL}${url}`;

const API_PRODUCTS = `${import.meta.env.VITE_API_URL}/api/products`;
const API_CATEGORIES = `${import.meta.env.VITE_API_URL}/api/categories`;

const Products = () => {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [productsData, setProductsData] = useState({
    products: [],
    total: 0,
    page: 1,
    limit: 10,
  });

  const [query, setQuery] = useState({
    search: "",
    category: "",
    page: 1,
    limit: 10,
  });

  const [form, setForm] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
    stock: 0,
    status: true,
  });

  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);

  const [editMode, setEditMode] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editRemovedImages, setEditRemovedImages] = useState([]);
  const [editNewFiles, setEditNewFiles] = useState([]);
  const [editPreviewNew, setEditPreviewNew] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [query.page, query.limit, query.search, query.category]);

  const fetchCategories = async () => {
    const res = await axios.get(API_CATEGORIES);
    setCategories(res.data);
  };

  const fetchProducts = async () => {
    const params = {
      page: query.page,
      limit: query.limit,
      search: query.search,
      category: query.category,
      showHidden: true,
    };

    const res = await axios.get(API_PRODUCTS, { params });

    setProductsData({
      products: res.data.products,
      total: res.data.total,
      page: res.data.page,
      limit: res.data.limit,
    });
  };

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setPreviewImages(files.map((f) => URL.createObjectURL(f)));
  };

  const addProduct = async () => {

    try {
      if (!form.name || !form.price || !form.category) {
        addToast("Please fill all required fields", "error");
        return;
      }


      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      images.forEach((f) => fd.append("images", f));

      await axios.post(API_PRODUCTS, fd);
      addToast("Product added successfully", "success");

      setForm({
        name: "",
        price: "",
        description: "",
        category: "",
        stock: 0,
        status: true,
      });

      setImages([]);
      setPreviewImages([]);

      fetchProducts();
    }

    catch (err) {
      addToast("Failed to add product", "error");
    }
  };

  const openEdit = (p) => {
    setEditingProduct(p);
    setEditMode(true);
    setEditRemovedImages([]);
    setEditNewFiles([]);
    setEditPreviewNew([]);
  };

  const toggleRemoveExisting = (img) => {
    setEditRemovedImages((prev) =>
      prev.includes(img)
        ? prev.filter((x) => x !== img)
        : [...prev, img]
    );
  };

  const onEditNewFiles = (e) => {
    const f = Array.from(e.target.files);
    setEditNewFiles((prev) => prev.concat(f));
    setEditPreviewNew((prev) =>
      prev.concat(f.map((ff) => URL.createObjectURL(ff)))
    );
  };

  const saveEdit = async () => {

  const fd = new FormData();

  fd.append("name", editingProduct.name);
  fd.append("price", editingProduct.price);
  fd.append("stock", editingProduct.stock);

  fd.append(
    "category",
    editingProduct?.category?._id || editingProduct.category
  );

  fd.append("description", editingProduct.description);
  fd.append("status", editingProduct.status);

  fd.append("removedImages", JSON.stringify(editRemovedImages));

  editNewFiles.forEach(f => fd.append("images", f));

  await axios.put(`${API_PRODUCTS}/${editingProduct._id}`, fd);
  
  setEditMode(false);
  fetchProducts();
};


  const deleteProduct = async (id) => {
    if (!window.confirm("Delete product?")) return;
    await axios.delete(`${API_PRODUCTS}/${id}`);

    addToast("Product deleted", "info");
    fetchProducts();
  };

  const totalPages = Math.max(
    1,
    Math.ceil(productsData.total / productsData.limit)
  );

  return (
    <DashboardLayout>
      <div className="container mt-3 products-wrapper">
        <h2 className="fw-bold" style={{ color: 'white' }}>Manage Products</h2>

        <div className="row g-2 mb-2">
          <div className="col-12 col-md-4">
            <input
              className="form-control"
              placeholder="Search product..."
              value={query.search}
              onChange={(e) =>
                setQuery({ ...query, search: e.target.value, page: 1 })
              }
            />
          </div>

          <div className="col-12 col-md-3">
            <select
              className="form-control"
              value={query.category}
              onChange={(e) =>
                setQuery({ ...query, category: e.target.value, page: 1 })
              }
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card p-3 mb-3">
          <div className="row g-2">
            <div className="col-12 col-md-4">
              <input
                name="name"
                value={form.name}
                onChange={onChange}
                className="form-control"
                placeholder="Name"
              />
            </div>

            <div className="col-6 col-md-2">
              <input
                name="price"
                value={form.price}
                onChange={onChange}
                className="form-control"
                placeholder="Price"
              />
            </div>

            <div className="col-6 col-md-3">
              <select
                name="category"
                value={form.category}
                onChange={onChange}
                className="form-control"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-3">
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={onChange}
                className="form-control"
                placeholder="Stock"
              />
            </div>

            <div className="col-12 mt-2">
              <textarea
                name="description"
                value={form.description}
                onChange={onChange}
                className="form-control"
                placeholder="Description"
              />
            </div>

            <div className="col-md-6 mt-2">
              <input
                type="file"
                multiple
                onChange={onImageChange}
                className="form-control"
              />
            </div>

            <div className="col-12 mt-2 d-flex gap-2 flex-wrap">
              {previewImages.map((p, i) => (
                <img key={i} src={p} className="preview-thumb" alt="" />
              ))}
            </div>

            <div className="col-12 mt-2">
              <button className="btn btn-dark me-2" onClick={addProduct}>
                Add Product
              </button>
            </div>
          </div>
        </div>

        <div className="products-table-wrapper">
          <table className="table table-bordered products-table">
            <thead className="table-dark">
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {productsData.products.map((p) => (
                <tr key={p._id}>
                  <td>
                    {p.images?.[0] ? (
                      <img
                        src={getImageUrl(p.images[0])}
                        className="product-thumb"
                        alt=""
                      />
                    ) : (
                      "-"
                    )}
                  </td>

                  <td>{p.name}</td>
                  <td>{p.category?.name}</td>
                  <td>₹{p.price}</td>
                  <td>{p.stock}</td>

                  <td>
                    {p.status ? (
                      <span className="badge bg-success">Active</span>
                    ) : (
                      <span className="badge bg-secondary">Hidden</span>
                    )}
                  </td>

                  <td>
                    <button
                      className="btn btn-sm btn-outline-secondary me-1 mobile-full-width"
                      onClick={async () => {
                        await axios.put(
                          `${API_PRODUCTS}/${p._id}/status`,
                          { status: !p.status }
                        );
                        fetchProducts();
                      }}
                    >
                      {p.status ? "Hide" : "Unhide"}
                    </button>

                    <button
                      className="btn btn-sm btn-warning me-1 mobile-full-width"
                      onClick={() => openEdit(p)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-sm btn-danger mobile-full-width"
                      onClick={() => deleteProduct(p._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal show={editMode} onHide={() => setEditMode(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Product</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingProduct && (
            <>
              <input
                className="form-control mb-2"
                value={editingProduct.name || ""}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, name: e.target.value })
                }
                placeholder="Product Name"
              />

              <input
                type="number"
                className="form-control mb-2"
                value={editingProduct.price || ""}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, price: e.target.value })
                }
                placeholder="Price"
              />

              <input
                type="number"
                className="form-control mb-2"
                value={editingProduct.stock || ""}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, stock: e.target.value })
                }
                placeholder="Stock"
              />

              <select
                className="form-control mb-2"
                value={editingProduct.category?._id || editingProduct.category || ""}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, category: e.target.value })
                }
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <textarea
                className="form-control mb-2"
                value={editingProduct.description || ""}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, description: e.target.value })
                }
                placeholder="Description"
              />

              <select
                className="form-control mb-2"
                value={editingProduct.status}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    status: e.target.value === "true",
                  })
                }
              >
                <option value="true">Active</option>
                <option value="false">Hidden</option>
              </select>

              <div className="d-flex gap-2 flex-wrap mt-2">
                {(editingProduct.images || []).map((img, i) => (
                  <div key={i} style={{ position: "relative" }}>
                    <img
                      src={getImageUrl(img)}
                      className="edit-thumb"
                      onClick={() => toggleRemoveExisting(img)}
                    />
                    {editRemovedImages.includes(img) && (
                      <div className="removed-overlay">REMOVED</div>
                    )}
                  </div>
                ))}
              </div>

              <input
                type="file"
                multiple
                className="form-control mt-2"
                onChange={onEditNewFiles}
              />

              <div className="d-flex gap-2 flex-wrap mt-2">
                {editPreviewNew.map((src, i) => (
                  <img key={i} src={src} className="edit-thumb" alt="" />
                ))}
              </div>
            </>

          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setEditMode(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={saveEdit}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default Products;
