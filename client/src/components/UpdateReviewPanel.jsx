import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useUserStore from './userStore';

function UpdateReviewPanel({ reviewID, onUpdateComplete }) {
  const currentUser = useUserStore(state => state.user);
  const [title, setTitle] = useState('');
  const [rating, setRating] = useState(1);
  const [reviewText, setReviewText] = useState('');
  const [itemCondition, setItemCondition] = useState('Excellent');
  const [communicationWithOwner, setCommunicationWithOwner] = useState('Excellent');
  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchReviewData();
  }, [reviewID]);

  const fetchReviewData = async () => {
    try {
      const response = await axios.get(`http://localhost:3001/reviews/${reviewID}`, {
        headers: {
          'Authorization': `Bearer ${currentUser.token}`
        }
      });
      if (response.data.success) {
        const reviewData = response.data.data;
        setTitle(reviewData.title);
        setRating(reviewData.rating);
        setReviewText(reviewData.reviewText || '');
        setItemCondition(reviewData.itemCondition);
        setCommunicationWithOwner(reviewData.communicationWithOwner);
        setCurrentImage(reviewData.image);
      } else {
        setError(response.data.message || 'Failed to fetch review data. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch review data. Please try again.');
    }
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('rating', rating);
      formData.append('reviewText', reviewText);
      formData.append('itemCondition', itemCondition);
      formData.append('communicationWithOwner', communicationWithOwner);
      if (image) {
        formData.append('image', image);
      }

      const response = await axios.patch(`http://localhost:3001/reviews/${reviewID}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${currentUser.token}`
        }
      });

      if (response.data.success) {
        setSuccessMessage('Review updated successfully!');
        setError('');
        onUpdateComplete();
      } else {
        setError(response.data.message || 'Failed to update review. Please try again.');
        setSuccessMessage('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update review. Please try again.');
      setSuccessMessage('');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto border border-gray-300 rounded-lg shadow-lg p-6 bg-white">
      <h2 className="text-lg font-semibold mb-4">Update Review</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {successMessage && <p className="text-green-500 mb-4">{successMessage}</p>}
      
      <div className="mb-4">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          placeholder="Enter review title"
          required
        />
      </div>

      <div className="mb-4">
        <label htmlFor="rating" className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
        <input
          type="number"
          id="rating"
          value={rating}
          min="1"
          max="5"
          step="0.1"
          onChange={(e) => setRating(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          placeholder="Enter rating (1-5)"
          required
        />
      </div>

      <div className="mb-4">
        <label htmlFor="reviewText" className="block text-sm font-medium text-gray-700 mb-1">Review Text</label>
        <textarea
          id="reviewText"
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          placeholder="Enter your review (optional)"
          rows="4"
        />
      </div>

      <div className="mb-4">
        <label htmlFor="itemCondition" className="block text-sm font-medium text-gray-700 mb-1">Item Condition</label>
        <select
          id="itemCondition"
          value={itemCondition}
          onChange={(e) => setItemCondition(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          required
        >
          <option value="Excellent">Excellent</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
          <option value="Poor">Poor</option>
        </select>
      </div>

      <div className="mb-4">
        <label htmlFor="communicationWithOwner" className="block text-sm font-medium text-gray-700 mb-1">Communication with Owner</label>
        <select
          id="communicationWithOwner"
          value={communicationWithOwner}
          onChange={(e) => setCommunicationWithOwner(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          required
        >
          <option value="Excellent">Excellent</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
          <option value="Poor">Poor</option>
        </select>
      </div>

      <div className="mb-4">
        <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">Image</label>
        {currentImage && (
          <img src={currentImage} alt="Current review image" className="mb-2 max-w-full h-auto" />
        )}
        <input
          type="file"
          id="image"
          onChange={handleImageChange}
          className="w-full p-2 border border-gray-300 rounded-lg"
          accept="image/*"
        />
      </div>

      <button
        onClick={handleSubmit}
        className="bg-green-800 text-white py-2 px-4 rounded-lg hover:bg-blue-900"
      >
        Update Review
      </button>
    </div>
  );
}

export default UpdateReviewPanel;