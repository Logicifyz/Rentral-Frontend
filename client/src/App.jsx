// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import OrdersTable from './components/OrdersTable';
import RentalDashboard from './components/RentalDashboard';
import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  return (
    <Router>
      <div className="container mx-auto px-4 py-8">
        <Header />
        <Routes>
          <Route path="/" element={<OrdersTable />} />
          <Route path="/orders" element={<OrdersTable />} />
          <Route path="/rentals" element={<RentalDashboard />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;