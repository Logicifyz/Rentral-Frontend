// App.jsx
import "./App.css";
import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate } from "react-router-dom";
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
import Reward from "./components/Reward.jsx";
import RewardManagement from './components/RewardManagement';
import OrderManagement from "./components/OrderManagement.jsx";
import Orders from "./components/Orders.jsx";
import ProtectedRoute from "./components/ProtectedRoutes.jsx";
import OthersProfileView from "./pages/OthersProfileView.jsx";
import Chat from "./pages/Chat.jsx";
import LearnMore from "./pages/Learnmore.jsx";
import MockChat from "./pages/mockchat.jsx";
import SessionExpired from "./components/SessionExpired"; // Import the new component
import { jwtDecode } from "jwt-decode";
import useSessionStore from "./components/sessionStore";
import ContactForm from "./pages/Contactus.jsx";
function App() {
  const user = useUserStore(state => state.user);
  const isStaff = () => {
    return user !== null && user.role === 'staff';
  };

  return (
    <Router>
      <TokenCheck>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/register" element={<Layout><Register /></Layout>} />
          <Route path="/login" element={<Layout><Login /></Layout>} />
          <Route path="/gallery" element={<Layout><ItemList /></Layout>} />
          <Route path="/items/:listing_id" element={<Layout><ItemDetails /></Layout>} />
          <Route path="/send-password-reset-email" element={<SendPasswordResetEmail />} />
          <Route path="/resetpassword/:resetToken" element={<PasswordResetForm />} />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/order-management" element={<OrderManagement />} />
          <Route path="/chat" element={<Layout><Chat /></Layout>} />
          <Route path="/learn" element={<Layout><LearnMore /></Layout>} />
          <Route path="/rewards" element={<Layout><Reward /></Layout>} />
          <Route path="/profile/:userID" element={<Layout><OthersProfileView /></Layout>} />
          <Route path="/session-expiring" element={<Layout><SessionExpired /></Layout>} /> {/* Add this line */}
          <Route path="/contactus" element={<Layout><ContactForm /></Layout>} />


          {/* Protected Routes */}
          {user ? (
            isStaff() ? (
              <>
                {/* Staff-only Routes */}
                <Route path="/staffonly" element={<ProtectedLayout><Staffonly /></ProtectedLayout>} />
                {/* Redirect non-staff users to NotFound */}
                {/* <Route path="/profile" element={<Navigate to="/notfound" />} /> */}
              </>
            ) : (
              <>
                {/* Non-staff Routes */}
                <Route path="/profile" element={<Layout><ProfileView /></Layout>} />
                <Route path="/manage" element={<Layout><ManageItems /></Layout>} />
                {/* Redirect staff users to NotFound */}
                <Route path="/staffonly" element={<Navigate to="/" />} />
              </>
            )
          ) : (
            <>
              {/* Redirect unauthorized users to the Home page */}
              <Route path="/profile" element={<Navigate to="/" />} />
              <Route path="/staffonly" element={<Navigate to="/" />} />
            </>
          )}
          {/* Catch all unmatched routes */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TokenCheck>
    </Router>
  );
}

// Layout for public routes
function Layout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

// Layout for protected routes
function ProtectedLayout({ children }) {
  return (
    <>
      <Sidebar />
      <main>{children}</main>
    </>
  );
}

function TokenCheck({ children }) {
  const user = useUserStore(state => state.user);
  const clearUser = useUserStore(state => state.clearUser);
  const navigate = useNavigate();
  const sessionExpiring = useSessionStore(state => state.sessionExpiring);
  const setSessionExpiring = useSessionStore(state => state.setSessionExpiring);

  useEffect(() => {
      const checkToken = () => {
          if (user) {
              const decodedToken = jwtDecode(user.token);
              const expirationTime = new Date(decodedToken.exp * 1000);
              const currentTime = new Date();
              const timeLeft = expirationTime - currentTime;

              if (timeLeft <= 15000 && !sessionExpiring) { // 15 seconds before expiry
                  setSessionExpiring(true);
                  navigate('/session-expiring');
              } else if (timeLeft <= 0) {
                  clearUser();
                  localStorage.removeItem("user");
                  navigate("/login");
              }
          }
      };

      const intervalId = setInterval(checkToken, 1000); // Check every second

      return () => clearInterval(intervalId);
  }, [user, clearUser, navigate, sessionExpiring, setSessionExpiring]);

  return children;
}

export default App;
