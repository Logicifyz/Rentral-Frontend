import React, { useState } from 'react';

const ReviewBox = ({ onSubmit }) => {
  const [stars, setStars] = useState(0);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (stars === 0) {
      setError('Please select a star rating');
      return;
    }
    if (description.trim().length < 10) {
      setError('Review must be at least 10 characters long');
      return;
    }
    onSubmit({ stars, description });
    setStars(0);
    setDescription('');
    setError('');
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl m-4 p-6">
      <h2 className="text-2xl font-bold mb-4">Write a Review</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="stars">
            Rating
          </label>
          <div className="flex mb-2">
            {[1, 2, 3, 4, 5].map((rating) => (
              <Star
                key={rating}
                size={32}
                onClick={() => setStars(rating)}
                fill={rating <= stars ? "gold" : "none"}
                stroke={rating <= stars ? "gold" : "currentColor"}
                className="cursor-pointer mr-1 transition-all duration-200 hover:scale-110"
              />
            ))}
          </div>
          <p className="text-sm text-gray-600">{stars > 0 ? `You've selected ${stars} star${stars > 1 ? 's' : ''}` : 'Select your rating'}</p>
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
            Review
          </label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            required
            placeholder="Write your review here (minimum 10 characters)"
            className="min-h-[100px]"
          />
          <p className="text-sm text-gray-600 mt-1">{1000 - description.length} characters remaining</p>
        </div>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <div className="flex items-center justify-between">
          <Button type="submit">
            Submit Review
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ReviewBox;