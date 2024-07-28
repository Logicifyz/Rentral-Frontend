import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ReviewList from '../components/ReviewList';

function ReviewListPage() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/reviews');
      const data = await response.json();
      setReviews(data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:3000/api/reviews/${id}`, { method: 'DELETE' });
      setReviews(reviews.filter(review => review.id !== id));
    } catch (error) {
      console.error('Error deleting review:', error);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Reviews</h1>
        <Link 
          to="/create" 
          className="bg-green-800 hover:bg-green-700 transition duration-300 text-white py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          Create New Review
        </Link>
      </div>
      <ReviewList reviews={reviews} onDelete={handleDelete} />
    </div>
  );
}

export default ReviewListPage;