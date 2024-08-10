import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReviewCard from './ReviewCard';
import UpdateReviewPanel from './UpdateReviewPanel';

function ReviewList() {
  const [reviews, setReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await axios.get('http://localhost:3001/reviews/all-reviews');
      setReviews(response.data);
    } catch (err) {
      setError('Failed to fetch reviews. Please try again.');
    }
  };

  const handleUpdate = (reviewID) => {
    setSelectedReview(reviewID);
  };

  const handleDelete = async (reviewID) => {
    try {
      await axios.delete(`http://localhost:3001/reviews/delete-review/${reviewID}`);
      fetchReviews(); // Refresh the list after deletion
    } catch (err) {
      setError('Failed to delete review. Please try again.');
    }
  };

  const handleUpdateComplete = () => {
    setSelectedReview(null);
    fetchReviews(); // Refresh the list after update
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Reviews</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      
      {selectedReview ? (
        <UpdateReviewPanel 
          reviewID={selectedReview} 
          onUpdateComplete={handleUpdateComplete}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map(review => (
            <ReviewCard
              key={review.reviewID}
              review={review}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default ReviewList;