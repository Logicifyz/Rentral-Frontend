// App.jsx
import "./App.css";
import React, { useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Staffonly from "./pages/Staffonly"; // Adjust filename as needed
import ProfileView from './pages/ProfileView';
import useUserStore from './components/userStore'; // Adjust import as per your project structure
import PasswordResetForm from "./components/PasswordResetForm";
import Header from "./components/Header";
import Home from './components/Home'; // Import a default Home component
import NotFound from "./components/NotFound";
import Footer from "./components/Footer";
import Sidebar from "./components/StaffSideBar";
import ItemList from './components/ItemList';
import ManageItems from './components/ManageItems';
import ItemDetails from './components/ItemDetail';
import SendPasswordResetEmail from "./components/SendPasswordResetEmail.jsx"; // Import SendPasswordResetEmail component
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx"; // Import VerifyEmailPage component
import OrderManagement from "./components/OrderManagement.jsx";
import Orders from "./components/Orders.jsx";
import ProtectedRoute from "./components/ProtectedRoutes.jsx";
import OthersProfileView from "./pages/OthersProfileView.jsx";
import Chat from "./pages/Chat.jsx";
import LearnMore from "./pages/Learnmore.jsx";
import MockChat from "./pages/mockchat.jsx";

import isTokenExpired from "./components/IsTokenExpired";

function App() {
  const user = useUserStore(state => state.user); // Fetch user state from the store
  // Function to check if the user is staff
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
        <Route path="/mockchat" element={<Layout><MockChat /></Layout>} />
        <Route path="/profile/:userID" element={<Layout><OthersProfileView /></Layout>} />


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

function WithHeader() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/profile" element={<ProfileView />} />
          <Route path="/profile" element={<ProtectedRoute><ProfileView /></ProtectedRoute>} />
        </Routes>
      </main>
    </>
  );
}

function TokenCheck({ children }) {
  const user = useUserStore(state => state.user); // Fetch user state from the store
  const clearUser = useUserStore(state => state.clearUser); // Retrieve clearUser from the store
  const navigate = useNavigate(); // Initialize navigate function

  useEffect(() => {
    const checkToken = () => {
      if (user && isTokenExpired(user.token)) {
        clearUser(); // Clear user from the store
        navigate("/login"); // Redirect to login page
      }
    };

    // Set interval to check the token every second
    const intervalId = setInterval(checkToken, 1000);

    return () => clearInterval(intervalId); // Clear interval on component unmount
  }, [user, clearUser, navigate]);

  return children; // Render the wrapped components
}



export default App;