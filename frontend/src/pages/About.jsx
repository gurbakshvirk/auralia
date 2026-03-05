import React from "react";
import "./StaticPages.css";

export default function About() {
  return (
    <div className="page-wrapper">
      <div className="container">
        <h1 className="page-title">About Us</h1>

        <p className="page-text">
          Welcome to our brand — where quality meets style. We are committed to providing a premium experience for all our customers.
        </p>

        <p className="page-text">
          Our mission is to create products that bring joy, comfort, and satisfaction. Every item is carefully selected and crafted with attention to detail.
        </p>

        <p className="page-text">
          Thank you for visiting our website. We hope you enjoy your experience with us!
        </p>

        <p className="page-text">
          <strong>Your Brand Name</strong>
        </p>
      </div>
    </div>
  );
}
