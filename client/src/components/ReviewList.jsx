import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReviewCard from './ReviewCard';
import UpdateReviewPanel from './UpdateReviewPanel';
import CreateReviewPanel from './CreateReviewPanel';
import useUserStore from './userStore';

function ReviewList() {
  const [reviews, setReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [showCreateReview, setShowCreateReview] = useState(false);
  const [error, setError] = useState('');
  const currentUser = useUserStore(state => state.user);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await axios.get('http://localhost:3001/reviews/all', {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      if (response.data.success) {
        setReviews(response.data.data);
      } else {
        setError(response.data.message || 'Failed to fetch reviews. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reviews. Please try again.');
    }
  };

  const handleUpdate = (reviewID) => {
    setSelectedReview(reviewID);
    setShowCreateReview(false);
  };

  const handleDelete = async (reviewID) => {
    try {
      const response = await axios.delete(`http://localhost:3001/reviews/${reviewID}`, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      if (response.data.success) {
        fetchReviews();
      } else {
        setError(response.data.message || 'Failed to delete review. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete review. Please try again.');
    }
  };

  const handleUpdateComplete = () => {
    setSelectedReview(null);
    fetchReviews();
  };

  const handleCreateReview = () => {
    setShowCreateReview(true);
    setSelectedReview(null);
  };

  const handleReviewCreated = () => {
    setShowCreateReview(false);
    fetchReviews();
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Reviews</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
     
      <button
        onClick={handleCreateReview}
        className="bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 mb-4"
      >
        Create New Review
      </button>
     
      {selectedReview ? (
        <UpdateReviewPanel
          reviewID={selectedReview}
          onUpdateComplete={handleUpdateComplete}
        />
      ) : showCreateReview ? (
        <CreateReviewPanel
          orderID="example-order-id" // You'll need to provide the actual orderID
          revieweeID={1} // You'll need to provide the actual revieweeID
          onReviewCreated={handleReviewCreated}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map(review => (
            <ReviewCard
              key={review.reviewID}
              review={review}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              currentUserID={currentUser.userID}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default ReviewList;