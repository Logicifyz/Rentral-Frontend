import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReviewEditForm from './ReviewEditForm';

const ReviewList = ({ type, id }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState(null);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/reviews/${type}/${id}`);
      setReviews(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setError('Error fetching reviews. Please try again later.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [type, id]);

  const handleDelete = async (reviewId) => {
    try {
      await axios.delete(`http://localhost:3000/api/reviews/${reviewId}`);
      fetchReviews(); // Refresh the list after deletion
    } catch (error) {
      console.error('Error deleting review:', error);
      setError('Error deleting review. Please try again.');
    }
  };

  const handleUpdate = async (updatedReview) => {
    try {
      await axios.put(`http://localhost:3000/api/reviews/${updatedReview.id}`, updatedReview);
      fetchReviews(); // Refresh the list after update
    } catch (error) {
      console.error('Error updating review:', error);
      setError('Error updating review. Please try again.');
    } finally {
      setEditingReviewId(null);
    }
  };

  const renderStars = (rating) => {
    const safeRating = Math.max(0, Math.min(rating, 5)); // Ensure rating is between 0 and 5
    return '★'.repeat(safeRating) + '☆'.repeat(5 - safeRating);
  };

  if (loading) return <div className="text-center">Loading...</div>;
  if (error) return <div className="text-center text-red-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Reviews</h2>
      {reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id} className="bg-white shadow rounded-lg p-4">
              {editingReviewId === review.id ? (
                <ReviewEditForm
                  reviewId={review.id}
                  initialReview={review}
                  onReviewUpdate={handleUpdate}
                />
              ) : (
                <>
                  <div className="flex items-center mb-2">
                    <div className="text-yellow-400">
                      {renderStars(review.rating)}
                    </div>
                    <span className="ml-2 font-semibold">{review.title}</span>
                  </div>
                  <p className="text-gray-600">{review.description}</p>
                  <div className="mt-2">
                    <button
                      onClick={() => setEditingReviewId(review.id)}
                      className="bg-blue-500 text-white px-2 py-1 rounded mr-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(review.id)}
                      className="bg-red-500 text-white px-2 py-1 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ReviewList;