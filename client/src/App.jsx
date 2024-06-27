import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Review from './components/Review';
import Register from './components/Register';
import Login from './components/Login';
import ReviewList from './components/ReviewList';
import ReviewBox from './components/ReviewBox';
import http from './api';
import "./App.css";
import "./index.css"

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const authenticateUser = async () => {
      const token = localStorage.getItem("accessToken");
      if (token) {
        try {
          const res = await http.get('/user/auth');
          setUser(res.data.user);
        } catch (error) {
          console.error("Authentication failed:", error);
          localStorage.removeItem("accessToken");
        }
      }
      setLoading(false);
    };

    authenticateUser();
  }, []);

  const logout = () => {
    localStorage.removeItem("accessToken");
    setUser(null);
    window.location = "/";
  };

  const PrivateRoute = () => {
    if (loading) return <div>Loading...</div>;
    return user ? <Outlet /> : <Navigate to="/login" />;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <Header user={user} logout={logout} />
      <Routes>
        <Route path="/" element={<Navigate to="/reviews" />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />
        <Route element={<PrivateRoute />}>
          <Route path="/reviews" element={<ReviewList />} />
          <Route path="/review/:id" element={<Review />} />
          <Route path="/create" element={<ReviewBox />} />
        </Route>
        <Route path="*" element={<h1>404 Not Found</h1>} />
      </Routes>
    </Router>
  );
}

export default App;
