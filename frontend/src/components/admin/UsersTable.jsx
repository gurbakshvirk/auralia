import React, { useState, useEffect, useContext } from "react";
import "./UsersTable.css";
import { AuthContext } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext.jsx";

const UsersTable = () => {
  const { user: currentUser } = useContext(AuthContext);
  const { addToast } = useToast();
  const [passwordInputs, setPasswordInputs] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    role: "user"
  });

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.log("Error loading users", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async () => {
    if (
      !form.name.trim() ||
      !form.username.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password.trim()
    ) {
      addToast("All fields are required!", "info");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      addToast("Please enter a valid email address!", "error");
      return;
    }

    if (form.role === "superadmin") {
      addToast("You cannot create a Super Admin from here!", "error");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (res.status !== 201) {
        alert(data.message || "Error creating user");
        return;
      }
      addToast("User added successfully!", "success");

      setForm({
        name: "",
        username: "",
        email: "",
        phone: "",
        password: "",
        role: "user"
      });

      setShowModal(false);
      fetchUsers();
    } catch (err) {
      console.log("Error creating user", err);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      const token = localStorage.getItem("token");

      await fetch(`${process.env.REACT_APP_API_URL}/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast("User deleted!", "error");


      setUsers(users.filter((u) => u._id !== id));
    } catch (err) {
      console.log("Delete error", err);
    }
  };

  const updateUserRole = async (id, newRole) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/role/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });


      addToast("User updated!", "info");


      const updated = await res.json();
      setUsers(users.map(u => u._id === id ? updated : u));
    } catch (error) {
      console.error("Role update failed", error);
    }
  };

  const handlePasswordChange = async (userId, newPassword) => {
    if (!newPassword) {
      addToast("Enter a password first!", "error");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/password/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ password: newPassword })
      });

      if (!res.ok) {
        addToast("Failed to update password", "error");
        return;
      }

      addToast("Password updated successfully", "success");
      setPasswordInputs(prev => ({ ...prev, [userId]: "" }));
    } catch (err) {
      console.error("Password update error", err);
    }
  };

  return (
    <div className="users-container">

      <div className="users-header">
        <h2>Users Management</h2>
        <button className="btn-add" onClick={() => setShowModal(true)}>
          + Add User
        </button>
      </div>

      <div className="table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Password</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u, i) => (
              <tr key={u._id}>
                <td>{i + 1}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>

                <td>
                  {u.role === "superadmin" ? (
                    <strong>Super Admin</strong>
                  ) : (
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u._id, e.target.value)}
                      className="role-select"
                    >
                      <option value="user">User</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  )}
                </td>

                <td>
                  {u.role !== "superadmin" &&
                    (currentUser.role === "superadmin" ||
                      (currentUser.role === "admin" && u.role === "user")) ? (
                    <div className="password-box">
                      <input
                        type="password"
                        value={passwordInputs[u._id] ?? ""}
                        onChange={(e) =>
                          setPasswordInputs(prev => ({
                            ...prev,
                            [u._id]: e.target.value
                          }))
                        }
                        placeholder="New password"
                      />
                      <button
                        onClick={() =>
                          handlePasswordChange(u._id, passwordInputs[u._id])
                        }
                      >
                        Update
                      </button>
                    </div>
                  ) : (
                    <em>••••••••</em>
                  )}
                </td>

                <td>
                  {u.role !== "superadmin" && (
                    <button className="btn-delete" onClick={() => deleteUser(u._id)}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Add New User</h3>

            <input
              type="text"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <input
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />

            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <input
              type="text"
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="user">User</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>

            <div className="modal-actions">
              <button className="btn-save" onClick={handleAddUser}>
                Save
              </button>
              <button className="btn-cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UsersTable;
