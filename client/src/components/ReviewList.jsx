import React, { useEffect, useState, useCallback } from 'react';
import { Search, Plus } from 'lucide-react';
import api from '../http';
import dayjs from 'dayjs';
import global from '../global';

const ReviewBox = ({ review, onEdit, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedReview, setEditedReview] = useState(review);

  const handleEdit = () => setIsEditing(true);
  const handleSave = () => {
    onEdit(editedReview);
    setIsEditing(false);
  };
  const handleCancel = () => {
    setEditedReview(review);
    setIsEditing(false);
  };

  return (
    <div className="bg-white shadow rounded-lg p-4">
      {isEditing ? (
        <EditMode
          editedReview={editedReview}
          setEditedReview={setEditedReview}
          handleSave={handleSave}
          handleCancel={handleCancel}
        />
      ) : (
        <ViewMode
          review={review}
          handleEdit={handleEdit}
          onDelete={onDelete}
        />
      )}
    </div>
  );
};

const EditMode = ({ editedReview, setEditedReview, handleSave, handleCancel }) => (
  <>
    <input
      type="number"
      value={editedReview.stars}
      onChange={(e) => setEditedReview(prev => ({ ...prev, stars: parseInt(e.target.value, 10) }))}
      className="mb-2 p-2 border rounded"
      min="1"
      max="5"
    />
    <textarea
      value={editedReview.description}
      onChange={(e) => setEditedReview(prev => ({ ...prev, description: e.target.value }))}
      className="w-full p-2 mb-2 border rounded"
    />
    <button onClick={handleSave} className="bg-green-500 text-white px-4 py-2 rounded mr-2">Save</button>
    <button onClick={handleCancel} className="bg-gray-500 text-white px-4 py-2 rounded">Cancel</button>
  </>
);

const ViewMode = ({ review, handleEdit, onDelete }) => (
  <>
    <div className="flex mb-2">
      <h2 className="text-xl font-semibold flex-grow">Product Review</h2>
      <div>
        <button onClick={handleEdit} className="text-blue-500 mr-2">Edit</button>
        <button onClick={() => onDelete(review.review_id)} className="text-red-500">Delete</button>
      </div>
    </div>
    <div className="flex items-center mb-2 text-yellow-500">
      {"★".repeat(review.stars)}{"☆".repeat(5 - review.stars)}
      <span className="ml-1">{review.stars}</span>
    </div>
    <div className="mb-2 text-gray-600">
      <span>Renter: {review.renter?.name}</span>
    </div>
    <div className="mb-2 text-gray-600">
      <span>Rentee: {review.rentee?.name}</span>
    </div>
    <p className="whitespace-pre-wrap">{review.description}</p>
    <div className="mt-2 text-sm text-gray-500">
      {dayjs(review.createdAt).format(global.datetimeFormat)}
    </div>
  </>
);

const AddReviewBox = ({ onAdd, onClose }) => {
  const [newReview, setNewReview] = useState({
    stars: 5,
    description: '',
    product_id: '',
    rentee_id: '',
    renter_id: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(newReview);
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 mb-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Add New Review</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
          <X size={24} />
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="stars">
            Stars
          </label>
          <input
            type="number"
            id="stars"
            value={newReview.stars}
            onChange={(e) => setNewReview(prev => ({ ...prev, stars: parseInt(e.target.value, 10) }))}
            className="w-full p-2 border rounded"
            min="1"
            max="5"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            value={newReview.description}
            onChange={(e) => setNewReview(prev => ({ ...prev, description: e.target.value }))}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="product_id">
            Product ID
          </label>
          <input
            type="number"
            id="product_id"
            value={newReview.product_id}
            onChange={(e) => setNewReview(prev => ({ ...prev, product_id: e.target.value }))}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="rentee_id">
            Rentee ID
          </label>
          <input
            type="number"
            id="rentee_id"
            value={newReview.rentee_id}
            onChange={(e) => setNewReview(prev => ({ ...prev, rentee_id: e.target.value }))}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="renter_id">
            Renter ID
          </label>
          <input
            type="number"
            id="renter_id"
            value={newReview.renter_id}
            onChange={(e) => setNewReview(prev => ({ ...prev, renter_id: e.target.value }))}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          Add Review
        </button>
      </form>
    </div>
  );
};

const Reviews = () => {
  const [reviewList, setReviewList] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState(null);
  const [isAddingReview, setIsAddingReview] = useState(false);

  const fetchReviews = useCallback((searchTerm = '') => {
    api.get(`/reviews${searchTerm ? `?search=${searchTerm}` : ''}`)
      .then((res) => {
        if (Array.isArray(res.data)) {
          setReviewList(res.data);
          setError(null);
        } else {
          console.error('Expected an array of reviews, but got:', res.data);
          setReviewList([]);
          setError('Unable to load reviews. Please try again later.');
        }
      })
      .catch((err) => {
        console.error('Error fetching reviews:', err);
        setReviewList([]);
        setError('An error occurred while fetching reviews. Please try again later.');
      });
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSearch = () => fetchReviews(search);

  const handleAddReview = (newReview) => {
    const reviewToSubmit = {
      ...newReview,
      stars: parseInt(newReview.stars, 10),
      product_id: parseInt(newReview.product_id, 10),
      rentee_id: parseInt(newReview.rentee_id, 10),
      renter_id: parseInt(newReview.renter_id, 10)
    };

    api.post('/reviews', reviewToSubmit)
      .then((response) => {
        console.log('Review added successfully:', response.data);
        fetchReviews();
        setIsAddingReview(false);
        setError(null);
      })
      .catch((err) => {
        console.error('Error adding review:', err);
        setError(`An error occurred while adding the review: ${err.response?.data?.message || err.message}`);
      });
  };

  const handleEditReview = (updatedReview) => {
    api.put(`/reviews/${updatedReview.review_id}`, updatedReview)
      .then(() => {
        fetchReviews();
        setError(null);
      })
      .catch((err) => {
        console.error('Error editing review:', err);
        setError(`An error occurred while editing the review: ${err.response?.data?.message || err.message}`);
      });
  };

  const handleDeleteReview = (reviewId) => {
    api.delete(`/reviews/${reviewId}`)
      .then(() => {
        fetchReviews();
        setError(null);
      })
      .catch((err) => {
        console.error('Error deleting review:', err);
        setError(`An error occurred while deleting the review: ${err.response?.data?.message || err.message}`);
      });
  };

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-2xl font-bold my-4">Reviews</h1>
      
      <div className="flex items-center mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reviews..."
          className="p-2 border rounded flex-grow mr-2"
        />
        <button onClick={handleSearch} className="bg-blue-500 text-white px-4 py-2 rounded">
          <Search className="inline-block" />
        </button>
        <button onClick={() => setIsAddingReview(true)} className="bg-indigo-500 text-white px-4 py-2 rounded ml-2">
          <Plus className="inline-block" />
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {isAddingReview && (
        <AddReviewBox onAdd={handleAddReview} onClose={() => setIsAddingReview(false)} />
      )}

      {Array.isArray(reviewList) && reviewList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviewList.map((review) => (
            <ReviewBox
              key={review.review_id}
              review={review}
              onEdit={handleEditReview}
              onDelete={handleDeleteReview}
            />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 my-4">No reviews found.</p>
      )}
    </div>
  );
};

export default Reviews;