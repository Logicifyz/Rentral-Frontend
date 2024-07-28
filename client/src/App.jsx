// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import ReviewListPage from './components/ReviewListPage';
import CreateReviewPage from './components/CreateReviewPage';
import EditReviewPage from './components/EditReviewPage';
import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  return (
    <Router>
      <div className="container mx-auto px-4 py-8">
        <Header />
        <Routes>
          <Route path="/" element={<ReviewListPage />} />
          <Route path="/create" element={<CreateReviewPage />} />
          <Route path="/edit/:id" element={<EditReviewPage />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;