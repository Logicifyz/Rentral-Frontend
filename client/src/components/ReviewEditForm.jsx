import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ReviewEditForm = ({ reviewId, initialReview, onReviewUpdate }) => {
  const [rating, setRating] = useState(initialReview.rating);
  const [title, setTitle] = useState(initialReview.title);
  const [description, setDescription] = useState(initialReview.description);
  const [error, setError] = useState(null);

  useEffect(() => {
    setRating(initialReview.rating);
    setTitle(initialReview.title);
    setDescription(initialReview.description);
  }, [initialReview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await axios.put(`http://localhost:3000/api/reviews/${reviewId}`, {
        rating,
        title,
        description
      });
      
      onReviewUpdate(response.data);
    } catch (error) {
      console.error('Error updating review:', error);
      setError(error.response?.data?.message || 'Error updating review. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl mx-auto mt-8 p-4 bg-white shadow rounded-lg">
      <h3 className="text-xl font-bold mb-4">Edit Review</h3>
      <div className="mb-4">
        <label className="block mb-2">Rating</label>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
              onClick={() => setRating(star)}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <div className="mb-4">
        <label htmlFor="title" className="block mb-2">Title</label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border rounded"
          required
        />
      </div>
      <div className="mb-4">
        <label htmlFor="description" className="block mb-2">Description</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 border rounded"
          rows="4"
          required
        ></textarea>
      </div>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
        Update Review
      </button>
    </form>
  );
};

export default ReviewEditForm;