import { useState, useEffect } from 'react';
import { Container, Typography, Box, Button } from '@mui/material';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import Reviews from './pages/Reviews';
import AddReview from './pages/AddReview';
import EditReview from './pages/EditReview';
import AddProduct from './pages/AddProduct';
import EditProduct from './pages/EditProduct';
import MyForm from './pages/MyForm';
import Register from './pages/Register';
import Login from './pages/Login';
import Product from './pages/Product';
import http from './http';
import UserContext from './contexts/UserContext';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (localStorage.getItem("accessToken")) {
      http.get('/user/auth').then((res) => {
        setUser(res.data.user);
      });
    }
  }, []);

  const logout = () => {
    localStorage.clear();
    window.location = "/";
  };

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Router>
        <Header />
        <Container className="mt-4">
          <Routes>
            <Route path="/" element={<Reviews />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/addreview" element={<AddReview />} />
            <Route path="/editreview/:id" element={<EditReview />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/form" element={<MyForm />} />
          </Routes>
        </Container>
      </Router>
    </UserContext.Provider>
  );
}

export default App;
