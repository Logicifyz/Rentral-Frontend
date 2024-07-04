// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import Header from './components/Header';
import ReviewList from './components/ReviewList';
import ReviewForm from './components/ReviewForm';
import ReviewEditForm from './components/ReviewEditForm';

function App() {
  const handleReviewSubmit = (newReview) => {
    console.log('New review submitted:', newReview);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <Header />
        <div className="container mx-auto p-4">
          <nav className="mb-4">
            <ul className="flex space-x-4">
              <li>
                <Link to="/" className="text-blue-500 hover:text-blue-700">View Reviews</Link>
              </li>
              <li>
                <Link to="/add-review" className="text-blue-500 hover:text-blue-700">Add Review</Link>
              </li>
            </ul>
          </nav>

          <Routes>
            <Route path="/" element={<ReviewList type="product" id={1} />} />
            <Route path="/add-review" element={
              <ReviewForm
                reviewerId={1}
                reviewedId={1}
                reviewedType="product"
                onReviewSubmit={handleReviewSubmit}
              />
            } />
            <Route path="/edit-review/:id" element={
              <ReviewEditForm
                reviewerId={1}
                reviewedId={1}
                reviewedType="product"
                onReviewUpdate={handleReviewSubmit}
              />
            } />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;