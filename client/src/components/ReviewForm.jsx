import React, { useState } from 'react';
import axios from 'axios';

const ReviewForm = ({ reviewerId, reviewedId, reviewedType, onReviewSubmit }) => {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await axios.post('http://localhost:3000/api/reviews', {
        reviewer_id: reviewerId,
        reviewed_id: reviewedId,
        reviewed_type: reviewedType,
        rating,
        title,
        description
      });
      
      onReviewSubmit(response.data);
      setRating(0);
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error('Error submitting review:', error);
      setError(error.response?.data?.message || 'Error submitting review. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl mx-auto mt-8 p-4 bg-white shadow rounded-lg">
      <h3 className="text-xl font-bold mb-4">Write a Review</h3>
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
      <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
        Submit Review
      </button>
    </form>
  );
};

export default ReviewForm;



