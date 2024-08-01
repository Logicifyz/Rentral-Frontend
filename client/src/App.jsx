import React from "react";
import "./App.css";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Staffonly from "./pages/Staffonly";
import ProfileView from './pages/ProfileView';
import useUserStore from './components/userStore';
import PasswordResetForm from "./components/PasswordResetForm";
import Header from "./components/Header";
import Home from './components/Home';
import NotFound from "./components/NotFound";
import Footer from "./components/Footer";
import Sidebar from "./components/StaffSideBar";
import ItemList from './components/ItemList';
import ManageItems from './components/ManageItems';
import ItemDetails from './components/ItemDetail';
import SendPasswordResetEmail from "./components/SendPasswordResetEmail.jsx";
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx";
import OrderManagement from "./components/OrderManagement.jsx";
import Orders from "./components/Orders.jsx";
import ProtectedRoute from "./components/ProtectedRoutes.jsx";
import OthersProfileView from "./pages/OthersProfileView.jsx";
import ContactForm from "./pages/ContactForm.jsx"; // Import the new ContactForm component
import ThankYou from "./pages/ThankYou.jsx"; // Import the new ThankYou component

function App() {
  const user = useUserStore(state => state.user);

  const isStaff = () => {
    return user !== null && user.role === 'staff';
  };

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/register" element={<Layout><Register /></Layout>} />
        <Route path="/login" element={<Layout><Login /></Layout>} />
        <Route path="/resetpassword/:resetToken" element={<Layout><PasswordResetForm /></Layout>} />
        <Route path="/gallery" element={<Layout><ItemList /></Layout>} />
        <Route path="/items/:listing_id" element={<Layout><ItemDetails /></Layout>} />
        <Route path="/manage" element={<Layout><ManageItems /></Layout>} />
        <Route path="/send-password-reset-email" element={<SendPasswordResetEmail />} />
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/order-management" element={<OrderManagement />} />
        
        {/* New Contact Form and Thank You routes */}
        <Route path="/contact" element={<Layout><ContactForm /></Layout>} />
        <Route path="/thank-you" element={<Layout><ThankYou /></Layout>} />

        {/* Protected Routes */}
        {user ? (
          isStaff() ? (
            <>
              <Route path="/staffonly" element={<ProtectedLayout><Staffonly /></ProtectedLayout>} />
              <Route path="/profile" element={<Navigate to="/notfound" />} />
            </>
          ) : (
            <>
              <Route path="/profile" element={<Layout><ProfileView /></Layout>} />
              <Route path="/profile/:userID" element={<Layout><OthersProfileView /></Layout>} />
              <Route path="/staffonly" element={<Navigate to="/" />} />
            </>
          )
        ) : (
          <>
            <Route path="/profile" element={<Navigate to="/" />} />
            <Route path="/staffonly" element={<Navigate to="/" />} />
          </>
        )}

        {/* Catch all unmatched routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

// Layout components remain the same
function Layout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

function ProtectedLayout({ children }) {
  return (
    <>
      <Sidebar />
      <main>{children}</main>
    </>
  );
}

export default App;