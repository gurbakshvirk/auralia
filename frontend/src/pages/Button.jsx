import React from "react";
import styled from "styled-components";

const Button = ({ children, onClick }) => {
  return (
    <Wrapper onClick={onClick}>
      <div className="border" />
      <div className="glow" />
      <button>{children}</button>
    </Wrapper>
  );
};

const Wrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  /* BUTTON */
  button {
    position: relative;
    width: 150px;
    height: 46px;
    background: black;
    color: white;
    border-radius: 14px;
    border: none;
    font-size: 15px;
    z-index: 3;

    margin-bottom:15px;

  }

  /* GRADIENT BORDER RING */
  .border {
    position: absolute;
    inset: -3px;
    border-radius: 16px;
    background: linear-gradient(45deg, #5ad2ff, #d43bff);
    z-index: 2;
    transition: transform 0.6s ease;
        margin-bottom:15px;


  }

  /* SOFT GLOW */
  .glow {
    position: absolute;
    width: 190px;
    height: 70px;
    border-radius: 26px;
    background: radial-gradient(#8b6cff55, transparent);
    filter: blur(10px);
    z-index: 1;
  }

  /* ONLY BORDER ROTATES ON HOVER */
  &:hover .border {
    transform: rotate(180deg);
  }
`;

export default Button;
