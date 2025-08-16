import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";

import Products from "./pages/Products.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Subscribe from "./pages/Subscribe.jsx";
import Transactions from "./pages/Transactions.jsx";
import ProductsAdmin from "./pages/admin/ProductsAdmin.jsx";
import Subscriptions from "./pages/Subscriptions.jsx";
import Profile from "./pages/Profile.jsx";


import PrivateLayout from "./layouts/PrivateLayout.jsx";

export default function App() {
  return (
    <BrowserRouter>
    
      <Routes>
        {/* Públicas (sin navbar) */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Privadas (con navbar): un solo ProtectedRoute + Layout */}
        <Route
          element={
            <ProtectedRoute>
              <PrivateLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/admin/products" element={<ProductsAdmin />} />
          <Route path="/me/profile" element={<Profile />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
