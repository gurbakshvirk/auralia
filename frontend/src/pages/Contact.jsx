import React, { useState } from "react";
import "./StaticPages.css";

export default function Contact() {

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Thank you! We will get back to you soon.");
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="page-title">Contact Us</h1>

        <p className="page-text">
          Have questions or need assistance? Feel free to reach out to us. We’re here to help.
        </p>

        <form className="contact-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <textarea
            name="message"
            placeholder="Your Message"
            rows="5"
            value={form.message}
            onChange={handleChange}
            required
          />

          <button type="submit">Send Message</button>
        </form>

        <p className="page-text">
          <strong>Your Brand Name</strong>
        </p>
      </div>
    </div>
  );
}
