import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import axios from "axios";
import "./Categories.css";
import { useToast } from "../../context/ToastContext.jsx";

const API_URL = `${import.meta.env.VITE_API_URL}/api/categories`;

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [editValue, setEditValue] = useState("");
    const { addToast } = useToast();

  const fetchCategories = async () => {
    try {
      const res = await axios.get(API_URL);
      setCategories(res.data);
    } catch (err) {
      console.error("Error fetching categories", err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;

    try {
      await axios.post(API_URL, { name: newCategory });
      fetchCategories();
      setNewCategory("");
      addToast("Category added", "success");
    } catch (err) {
      console.error("Error adding category", err);
    }
  };

  const handleEdit = (id, name) => {
    setEditIndex(id);
    setEditValue(name);
  };

  const handleSaveEdit = async (id) => {
    try {
      await axios.put(`${API_URL}/${id}`, { name: editValue });
      fetchCategories();
      setEditIndex(null);
      setEditValue("");
       addToast("Category Updated", "info");
    } catch (err) {
      console.error("Error editing category", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
       addToast("Category Deleted", "error");
      fetchCategories();
    } catch (err) {
      console.error("Error deleting category", err);
    }
  };

  return (
    <DashboardLayout>
      <div className="categories-page container">
        <h2 className="page-title" style={{color: 'white'}}>Category Management</h2>

        <div className="category-input-row">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Enter category name"
            className="form-control category-input"
          />

          <button className="btn btn-dark" onClick={handleAddCategory}>
            Add
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>#</th>
                <th>Category Name</th>
                <th style={{ minWidth: "120px" }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((cat, index) => (
                <tr key={cat._id}>
                  <td>{index + 1}</td>

                  <td>
                    {editIndex === cat._id ? (
                      <input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="form-control"
                      />
                    ) : (
                      cat.name
                    )}
                  </td>

                  <td>
                    <div className="action-buttons">
                      {editIndex === cat._id ? (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => handleSaveEdit(cat._id)}
                        >
                          Save
                        </button>
                      ) : (
                        <button
                          className="btn btn-warning btn-sm"
                          onClick={() => handleEdit(cat._id, cat.name)}
                        >
                          Edit
                        </button>
                      )}

                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(cat._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Categories;
