import React, { useState } from 'react';
import axios from 'axios';

function CreateReviewPanel() {
  const [orderID, setOrderID] = useState('');
  const [reviewerID, setReviewerID] = useState('');
  const [revieweeID, setRevieweeID] = useState('');
  const [rating, setRating] = useState(1);
  const [reviewText, setReviewText] = useState('');
  const [itemCondition, setItemCondition] = useState('Excellent');
  const [communicationWithOwner, setCommunicationWithOwner] = useState('Excellent');
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async () => {
    try {
      const formData = new FormData();
      formData.append('orderID', orderID);
      formData.append('reviewerID', reviewerID);
      formData.append('revieweeID', revieweeID);
      formData.append('rating', rating);
      formData.append('reviewText', reviewText);
      formData.append('itemCondition', itemCondition);
      formData.append('communicationWithOwner', communicationWithOwner);
      if (image) {
        formData.append('image', image);
      }

      const response = await axios.post('http://localhost:3001/reviews/create-review', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSuccessMessage('Review submitted successfully!');
      setError('');
     
      // Reset form fields
      setOrderID('');
      setReviewerID('');
      setRevieweeID('');
      setRating(1);
      setReviewText('');
      setItemCondition('Excellent');
      setCommunicationWithOwner('Excellent');
      setImage(null);
    } catch (err) {
      setError('Failed to submit review. Please try again.');
      setSuccessMessage('');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto border border-gray-300 rounded-lg shadow-lg p-6 bg-white">
      <h2 className="text-lg font-semibold mb-4">Create a Review</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {successMessage && <p className="text-green-500 mb-4">{successMessage}</p>}
      
      <div className="mb-4">
        <label htmlFor="orderID" className="block text-sm font-medium text-gray-700 mb-1">Order ID (UUID)</label>
        <input
          type="text"
          id="orderID"
          value={orderID}
          onChange={(e) => setOrderID(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          placeholder="Enter Order ID"
          required
        />
      </div>

      <div className="mb-4">
        <label htmlFor="reviewerID" className="block text-sm font-medium text-gray-700 mb-1">Reviewer ID</label>
        <input
          type="number"
          id="reviewerID"
          value={reviewerID}
          onChange={(e) => setReviewerID(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          placeholder="Enter Reviewer ID"
          required
        />
      </div>

      <div className="mb-4">
        <label htmlFor="revieweeID" className="block text-sm font-medium text-gray-700 mb-1">Reviewee ID</label>
        <input
          type="number"
          id="revieweeID"
          value={revieweeID}
          onChange={(e) => setRevieweeID(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          placeholder="Enter Reviewee ID"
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
        className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
      >
        Submit Review
      </button>
    </div>
  );
}

export default CreateReviewPanel;
