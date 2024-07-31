import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Chat from "./pages/Chat.jsx";
import Staffonly from "./pages/Staffonly.jsx"; 
import ProfileView from './pages/ProfileView.jsx';
import useUserStore from './components/userStore';
import PasswordResetForm from "./components/PasswordResetForm.jsx";

function App() {
  const user = useUserStore(state => state.user);

  const isStaff = () => {
    return user !== null && user.role === 'staff';
  };

  return (
    <Router>
      <Routes>
        <Route path="*" element={<WithHeader />}></Route>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/resetpassword/:resetToken" element={<PasswordResetForm />} />
        {user && user.role !== null ? (
          <Route path="/staffonly" element={isStaff() ? <Staffonly /> : <Route component={() => <Navigate to="/" />} />} />
        ) : (
          <Route component={() => <Navigate to="/" />} />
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
