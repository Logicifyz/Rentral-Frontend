// App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Staffonly from "./pages/Staffonly.jsx"; // Adjust filename as needed
import ProfileView from './pages/ProfileView.jsx';
import useUserStore from './components/userStore'; // Adjust import as per your project structure
import SendPasswordResetEmail from "./components/SendPasswordResetEmail.jsx"; // Import SendPasswordResetEmail component
import PasswordResetForm from "./components/PasswordResetForm.jsx"; // Import PasswordResetForm component
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx"; // Import VerifyEmailPage component
import ProtectedRoute from "./components/ProtectedRoutes.jsx";


function App() {
  const user = useUserStore(state => state.user); // Fetch user state from the store

  // Function to check if the user is staff
  const isStaff = () => {
    return user !== null && user.role === 'staff';
  };

  return (
    <Router>
      <Routes>
        {/* Routes with Header */}
        <Route path="*" element={<WithHeader />}>
          {/* Add more routes here */}
        </Route>

        {/* Routes without Header */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/send-password-reset-email" element={<SendPasswordResetEmail />} />
        <Route path="/resetpassword/:resetToken" element={<PasswordResetForm />} /> {/* Add password reset route */}
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

        {/* Conditional routing based on user existence and role */}
        {user && user.role !==  null ? (
          <Route path="/staffonly" element={isStaff() ? <Staffonly /> : <Navigate to="/" />} />
        ) : (
          <Route path="*" element={<Navigate to="/" />} /> // Redirect to home page if user or role is null
        )}
      </Routes>
    </Router>
  );
}

function WithHeader() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/profile" element={<ProtectedRoute><ProfileView /></ProtectedRoute>} />
        </Routes>
      </main>
    </>
  );
}

export default App;
