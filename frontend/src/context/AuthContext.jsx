import { createContext, useState } from "react";
import { useNavigate } from "react-router-dom";


export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [user, setUser] = useState(
    localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null
  );

  const navigate = useNavigate();

  const saveAuth = (data) => {
    const userData = {
      ...data.user,
      token: data.token,
    };

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", userData.role);
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(data.token);
    setRole(userData.role);
    setUser(userData);
  };



  const loginWithGoogle = (userData) => {
    localStorage.setItem("token", userData.token);
    localStorage.setItem("role", userData.role);
    localStorage.setItem("user", JSON.stringify(userData));

    setToken(userData.token);
    setRole(userData.role);
    setUser(userData);
  };

  const login = async (email, password) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) return { success: false, message: data.message };


      saveAuth(data);

      saveAuth(data);
      return { success: true, user: data.user };
    } catch {
      return { success: false, message: "Server error" };
    }
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
    setUser(null);
    navigate("/");
  };

  return (
    <AuthContext.Provider value={{ token, role, user, login, logout, loginWithGoogle, }}>
      {children}
    </AuthContext.Provider>
  );
};
