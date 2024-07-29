import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Chat from "./pages/Chat.jsx"

import Staffonly from "./pages/Staffonly.jsx"; // Adjust filename as needed
import ProfileView from './pages/ProfileView.jsx';
import useUserStore from './components/userStore'; // Adjust import as per your project structure
import PasswordResetForm from "./components/PasswordResetForm.jsx";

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
        <Route path="/resetpassword/:resetToken" element={<PasswordResetForm />} />
        {/* Conditional routing based on user existence and role */}
        {user && user.role !== null ? (
          <Route path="/staffonly" element={isStaff() ? <Staffonly /> : <Route component={() => <Navigate to="/" />} />} />
        ) : (
          <Route component={() => <Navigate to="/" />} /> // Redirect to home page if user or role is null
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
          <Route path="/profile" element={<ProfileView />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
