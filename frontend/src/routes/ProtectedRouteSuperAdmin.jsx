import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ProtectedRouteSuperAdmin = ({ children }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "superadmin") {
    return <Navigate to="/not-authorized" replace />;
  }

  return children;
};

export default ProtectedRouteSuperAdmin;
