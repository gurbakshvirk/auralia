import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import "./Login.css";
import { useToast } from "../context/ToastContext.jsx";
import Button from "./Button";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const { addToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    const res = await login(email, password);

    if (res.success) {
      const role = localStorage.getItem("role");
      const userName = res.user?.name || "404";

      if (role === "superadmin") {
        navigate("/");
        addToast(`Welcome ${userName}, Logged in as Superadmin`, "success");
      } else if (role === "manager") {
        navigate("/");
        addToast(`Welcome ${userName}, Logged in as Admin` , "info");
      } else {
        navigate("/");
        addToast(`Welcome ${userName}, Logged in Successfully`, "success");
      }
    } else {
      setError(res.message || "Invalid credentials");
      addToast("Invalid password or User id", "warn");
    }
  };



  const handleGoogleLogin = () => {
    window.open(`${import.meta.env.VITE_API_URL}/api/auth/google`, "_self");
  };

  return (
    <section className="login-page">
      <div className="login-card">
        <h2 className="login-title">Welcome Back</h2>
        <p className="login-subtitle">Login to continue</p>

        {error && <p className="login-error">{error}</p>}

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Link to="/forgot-password" className="text-decoration-none">
            Forgot password?
          </Link>

          <button type="submit" className="login-btn">
            Login
          </button>

           <Button onClick={handleGoogleLogin}>
                      Login with Google
                    </Button>
        </form>
      </div>
    </section>
  );
};

export default Login;
