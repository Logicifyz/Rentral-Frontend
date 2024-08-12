import React, { useState } from 'react';
import axios from 'axios';
import useUserStore from './userStore';
import { Star, Package, MessageCircle, Image as ImageIcon, Send, X } from 'lucide-react';

function CreateReviewPanel({ orderId, onReviewCreated, onCancel }) {
  const currentUser = useUserStore(state => state.user);
  const [title, setTitle] = useState('');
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
        formData.append('orderID', orderId);
        formData.append('title', title);
        formData.append('rating', rating);
        formData.append('reviewText', reviewText);
        formData.append('itemCondition', itemCondition);
        formData.append('communicationWithOwner', communicationWithOwner);
        if (image) {
            formData.append('image', image);
        }

        const response = await axios.post('http://localhost:3001/reviews', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${currentUser.token}`
            }
        });

        if (response.data.success) {
            // Store the review submission state in localStorage
            localStorage.setItem(`reviewSubmitted_${orderId}`, true);
            setSuccessMessage('Review submitted successfully!');
            setError('');
            onReviewCreated(); // Notify parent component that the review was created
        } else {
            setError(response.data.message || 'Failed to submit review. Please try again.');
            setSuccessMessage('');
        }
    } catch (err) {
        setError(err.response?.data?.message || 'Failed to submit review. Please try again.');
        setSuccessMessage('');
    }
};

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-xl shadow-lg max-h-[70vh] overflow-hidden flex flex-col">
      <div className="sticky top-0 bg-white z-10 p-8 shadow-md">
        <h2 className="text-2xl font-bold text-gray-800">Create a Review</h2>
        {error && <p className="text-red-500 mb-4 bg-red-100 p-3 rounded-lg">{error}</p>}
        {successMessage && <p className="text-green-800 mb-4 bg-green-100 p-3 rounded-lg">{successMessage}</p>}
      </div>
      <div className="p-8 flex-grow overflow-y-auto">
        <div className="mb-6">
          <label htmlFor="title" className="flex items-center text-sm font-bold text-gray-700 mb-2">Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-800 focus:border-transparent"
            placeholder="Enter review title"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="rating" className="flex items-center text-sm font-bold text-gray-700 mb-2">
            <Star className="w-5 h-5 text-yellow-400 mr-2" />
            Rating
          </label>
          <input
            type="number"
            id="rating"
            value={rating}
            min="1"
            max="5"
            step="0.1"
            onChange={(e) => setRating(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-800 focus:border-transparent"
            placeholder="Enter rating (1-5)"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="reviewText" className="flex items-center text-sm font-bold text-gray-700 mb-2">Review Text</label>
          <textarea
            id="reviewText"
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-800 focus:border-transparent"
            placeholder="Enter your review (optional)"
            rows="4"
          />
        </div>

        <div className="mb-6">
          <label htmlFor="itemCondition" className="flex items-center text-sm font-bold text-gray-700 mb-2">
            <Package className="w-5 h-5 text-gray-400 mr-2" />
            Item Condition
          </label>
          <select
            id="itemCondition"
            value={itemCondition}
            onChange={(e) => setItemCondition(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-800 focus:border-transparent"
            required
          >
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
        </div>

        <div className="mb-6">
          <label htmlFor="communicationWithOwner" className="flex items-center text-sm font-bold text-gray-700 mb-2">
            <MessageCircle className="w-5 h-5 text-gray-400 mr-2" />
            Communication with Owner
          </label>
          <select
            id="communicationWithOwner"
            value={communicationWithOwner}
            onChange={(e) => setCommunicationWithOwner(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-800 focus:border-transparent"
            required
          >
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
        </div>

        <div className="mb-6">
          <label htmlFor="image" className="flex items-center text-sm font-bold text-gray-700 mb-2">
            <ImageIcon className="w-5 h-5 text-gray-400 mr-2" />
            Image
          </label>
          <input
            type="file"
            id="image"
            onChange={handleImageChange}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-800 focus:border-transparent"
            accept="image/*"
          />
        </div>

        <div className="flex justify-between mt-6">
          <button
            onClick={onCancel}
            className="bg-gray-300 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-400 transition-colors duration-200 flex items-center justify-center"
          >
            <X className="w-5 h-5 mr-2" />
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="bg-green-800 text-white py-3 px-6 rounded-lg hover:bg-green-900 transition-colors duration-200 flex items-center justify-center"
          >
            <Send className="w-5 h-5 mr-2" />
            Submit Review
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateReviewPanel;