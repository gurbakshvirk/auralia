import { useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function GoogleSuccess() {
  const navigate = useNavigate();
  const { loginWithGoogle } = useContext(AuthContext);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (!token) return;

    fetch(`${import.meta.env.VITE_API_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((user) => {
        const userData = { ...user, token }; 
        loginWithGoogle(userData); 
        navigate("/");
      })
      .catch((err) => {
        console.log("Google login error:", err);
      });
  }, [navigate, loginWithGoogle]);

  return <div>Logging you in...</div>;
}
