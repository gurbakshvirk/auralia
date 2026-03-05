import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Register.css";
import Button from "./Button";


const API_URL = `${import.meta.env.VITE_API_URL}/api/auth/register`;

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    phone: "",
    password: ""
  });


  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const passwordRegex =
    /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&._-])[A-Za-z\d@$!%*?&._-]{8,}$/;


  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [showEmailHint, setShowEmailHint] = useState(false);


  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleGoogleLogin = () => {
    window.open(`${import.meta.env.VITE_API_URL}/api/auth/google`, "_self");
  };


  const handleSubmit = async (e) => {
    e.preventDefault();



    if (!emailRegex.test(form.email)) {
      setError("Please enter a valid email address");
      setMessage("");
      return;
    }

    // if (!passwordRegex.test(form.password)) {
    //   setError(
    //     "Password must be at least 8 characters, include uppercase, lowercase, number & special character"
    //   );
    //   setMessage("");
    //   return;
    // }


    try {
      await axios.post(API_URL, form);
      setMessage("Registered Successfully!");
      setError("");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Error occurred");
      setMessage("");
    }
  };

  return (
    <section className="register-page">
      <div className="register-card">
        <h2 className="register-title">Create Account</h2>
        <p className="register-subtitle">Join us and start shopping</p>

        {message && <p className="register-success">{message}</p>}
        {error && <p className="register-error">{error}</p>}

        <form onSubmit={handleSubmit}>



           <Button onClick={handleGoogleLogin}>
            Login with Google or
          </Button>

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            onFocus={() => setShowEmailHint(true)}
            onBlur={() => setShowEmailHint(false)}
            required
          />

          {showEmailHint && (
            <div className="email-hint">
              Use a valid format like: name@example.com
            </div>
          )}


          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            required
          />

         
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onFocus={() => setShowHint(true)}
            onBlur={() => setShowHint(false)}
            onChange={handleChange}
            required
          />

          {showHint && (
            <div className="password-hint">
              Must include UPPERCASE, lowercase, number(1-2) & special character (min 8 chars)
            </div>
          )}



          <button type="submit" className="register-btn">
            Register
          </button>

         

        </form>


      </div>
    </section>
  );
}
