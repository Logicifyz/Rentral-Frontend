import React, { useState } from 'react';
import axiosInstance from '../api/axios';


const ReviewManager = () => {
  const [reviewData, setReviewData] = useState({ id: '', content: '' });
  const [message, setMessage] = useState('');
  const [reviews, setReviews] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setReviewData({ ...reviewData, [name]: value });
  };

  const handleCreateReview = async () => {
    try {
      const response = await axiosInstance.post('/reviews', reviewData);
      setMessage('Review Created!');
      setReviewData({ id: '', content: '' });
      fetchAllReviews(); // Refresh reviews list
    } catch (error) {
      console.error('Error creating review:', error);
      setMessage('Failed to create review.');
    }
  };

  const fetchAllReviews = async () => {
    try {
      const response = await axiosInstance.get('/reviews');
      if (Array.isArray(response.data)) {
        setReviews(response.data);
      } else {
        console.error('Expected an array of reviews, but got:', response.data);
        setReviews([]); // Fallback to an empty array if the response is not as expected
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setReviews([]); // Fallback to an empty array in case of error
    }
  };

  const fetchReviewById = async (id) => {
    try {
      const response = await axiosInstance.get(`/reviews/${id}`);
      setReviewData(response.data);
    } catch (error) {
      console.error('Error fetching review:', error);
      setMessage('Failed to fetch review.');
    }
  };

  const handleUpdateReview = async (id) => {
    try {
      const response = await axiosInstance.put(`/reviews/${id}`, reviewData);
      setMessage('Review Updated!');
      setReviewData({ id: '', content: '' });
      fetchAllReviews(); // Refresh reviews list
    } catch (error) {
      console.error('Error updating review:', error);
      setMessage('Failed to update review.');
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      const response = await axiosInstance.delete(`/reviews/${id}`);
      setMessage('Review Deleted!');
      fetchAllReviews(); // Refresh reviews list
    } catch (error) {
      console.error('Error deleting review:', error);
      setMessage('Failed to delete review.');
    }
  };

  const fetchReviewsByRenteeId = async (id) => {
    try {
      const response = await axiosInstance.get(`/reviews/rentee/${id}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching rentee reviews:', error);
      setMessage('Failed to fetch rentee reviews.');
    }
  };

  const fetchReviewsByRenterId = async (id) => {
    try {
      const response = await axiosInstance.get(`/reviews/renter/${id}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching renter reviews:', error);
      setMessage('Failed to fetch renter reviews.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Manage Reviews</h2>
      <input
        type="text"
        name="id"
        value={reviewData.id}
        onChange={handleInputChange}
        placeholder="Review ID"
        className="mb-4 p-2 border border-gray-300 rounded w-full"
      />
      <textarea
        name="content"
        value={reviewData.content}
        onChange={handleInputChange}
        placeholder="Review Content"
        className="mb-4 p-2 border border-gray-300 rounded w-full"
      />
      <button
        onClick={handleCreateReview}
        className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-700"
      >
        Create Review
      </button>
      <button
        onClick={() => handleUpdateReview(reviewData.id)}
        className="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-700 ml-2"
      >
        Update Review
      </button>
      <button
        onClick={() => handleDeleteReview(reviewData.id)}
        className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-700 ml-2"
      >
        Delete Review
      </button>
      <button
        onClick={fetchAllReviews}
        className="bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-700 ml-2"
      >
        Fetch All Reviews
      </button>
      <button
        onClick={() => fetchReviewById(reviewData.id)}
        className="bg-yellow-500 text-white py-2 px-4 rounded hover:bg-yellow-700 ml-2"
      >
        Fetch Review by ID
      </button>
      <button
        onClick={() => fetchReviewsByRenteeId(reviewData.id)}
        className="bg-purple-500 text-white py-2 px-4 rounded hover:bg-purple-700 ml-2"
      >
        Fetch Reviews by Rentee ID
      </button>
      <button
        onClick={() => fetchReviewsByRenterId(reviewData.id)}
        className="bg-teal-500 text-white py-2 px-4 rounded hover:bg-teal-700 ml-2"
      >
        Fetch Reviews by Renter ID
      </button>
      {message && <p className="mt-4 text-red-500">{message}</p>}
      <div className="mt-4">
        {reviews.map((review) => (
          <div key={review.id} className="p-4 border border-gray-300 rounded mb-2">
            <p><strong>ID:</strong> {review.id}</p>
            <p><strong>Content:</strong> {review.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewManager;




