import "./styles/main.css";

import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useContext, lazy, Suspense } from "react";

import ProtectedRouteSuperAdmin from "./routes/ProtectedRouteSuperAdmin.jsx";




import { AuthContext } from "./context/AuthContext";
import PublicLayout from "./layouts/PublicLayout";

const Home = lazy(() => import("./pages/Home"));
// const Dresses = lazy(() => import("./pages/Dresses"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));

const AllProducts = lazy(() => import("./pages/Products/AllProducts"));
const CategoryProducts = lazy(() =>
  import("./pages/Products/CategoryProducts")
);
const CartPage = lazy(() => import("./pages/CartPage"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const SingleProduct = lazy(() => import("./pages/Products/SingleProduct"));
const BuyNow = lazy(() => import("./pages/Products/BuyNow"));
const OrderSuccess = lazy(() =>
  import("./pages/Products/OrderSuccess")
);
const CheckoutPage = lazy(() =>
  import("./pages/Products/CheckoutPage")
);
const MyOrders = lazy(() => import("./pages/MyOrders"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const SearchResults = lazy(() => import("./pages/SearchResults"));
const GoogleSuccess = lazy(() => import("./pages/GoogleSuccess"));



// Dashboards
const SuperAdminDashboard = lazy(() =>
  import("./pages/admin/SuperAdminDashboard")
);
const ManagerDashboard = lazy(() =>
  import("./pages/manager/ManagerDashboard")
);
// const UserDashboard = lazy(() => import("./pages/UserDashboard"));








function App() {
  const { user } = useContext(AuthContext);

  const ProtectedRoute = ({ children, role }) => {
    if (!user) return <Navigate to="/login" />;

    if (role && user.role !== role) return <Navigate to="/" />;

    return children;
  };

  useEffect(() => {
  }, []);

  return (
    <>
     <Suspense fallback={<div className="page-loading">Loading...</div>}>
      <Routes>

        {/*  Public Routes */}
        <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />

        {/* <Route path="/dresses" element={<PublicLayout><Dresses /></PublicLayout>} /> */}

        <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
        <Route path="/register" element={<PublicLayout><Register /></PublicLayout>} />




        <Route path="/category/:slug" element={<PublicLayout><CategoryProducts /></PublicLayout>} />
        <Route path="/AllProducts" element={<PublicLayout><AllProducts /></PublicLayout>} />
        <Route path="/CartPage" element={<PublicLayout><CartPage /></PublicLayout>} />
        <Route path="/Wishlist" element={<PublicLayout><Wishlist /></PublicLayout>} />
        <Route path="/product/:id" element={<PublicLayout><SingleProduct /></PublicLayout>} />

        <Route path="/buynow/:id" element={<PublicLayout><BuyNow /></PublicLayout>} />
        <Route path="/order-success" element={<PublicLayout><OrderSuccess /></PublicLayout>} />
        <Route path="/CheckoutPage" element={<PublicLayout><CheckoutPage /></PublicLayout>} />
        <Route path="/myorders" element={<PublicLayout><MyOrders /></PublicLayout>} />
        <Route path="/forgot-password" element={<PublicLayout><ForgotPassword /></PublicLayout>} />
        <Route path="/reset-password/:token" element={<PublicLayout><ResetPassword /></PublicLayout>} />
        <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
        <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />

        <Route path="/search" element={<PublicLayout><SearchResults /></PublicLayout>} />
        <Route path="/google-success" element={<PublicLayout><GoogleSuccess /></PublicLayout>} />











        {/*  Super Admin Route */}
        <Route
          path="/SuperAdminDashboard"
          element={
            <ProtectedRouteSuperAdmin>
              <SuperAdminDashboard />
            </ProtectedRouteSuperAdmin>
          }
        />

        {/* Manager Dashboard */}
        <Route
          path="/ManagerDashboard"
          element={
            <ProtectedRoute role="manager">
              <ManagerDashboard />
            </ProtectedRoute>
          }
        />

        {/*  Normal User Dashboard */}
        {/* <Route
          path="/UserDashboard"
          element={
            <ProtectedRoute role="user">
              <UserDashboard />
            </ProtectedRoute>
          }
        /> */}

      </Routes>
      </Suspense> 
    </>
  );
}

export default App;
