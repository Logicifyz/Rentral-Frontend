import React, { useEffect, useState } from 'react';

// Simplified Button component
const Button = ({ children, onClick, type = 'button', className = '' }) => (
  <button
    type={type}
    onClick={onClick}
    className={`px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 ${className}`}
  >
    {children}
  </button>
);

// Simplified Input component
const Input = ({ name, value, onChange, placeholder, required, type = 'text' }) => (
  <input
    type={type}
    name={name}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    required={required}
    className="w-full px-3 py-2 border rounded"
  />
);

// Simplified Textarea component
const Textarea = ({ name, value, onChange, placeholder, required }) => (
  <textarea
    name={name}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    required={required}
    className="w-full px-3 py-2 border rounded"
  />
);

const ReviewForm = ({ onSubmit, initialData = {}, onCancel }) => {
  const [formData, setFormData] = useState(initialData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        name="renter_username"
        value={formData.renter_username || ''}
        onChange={handleChange}
        placeholder="Renter Username"
        required
      />
      <Input
        name="rentee_username"
        value={formData.rentee_username || ''}
        onChange={handleChange}
        placeholder="Rentee Username"
        required
      />
      <Input
        type="number"
        name="stars"
        value={formData.stars || ''}
        onChange={handleChange}
        placeholder="Stars (1-5)"
        min="1"
        max="5"
        required
      />
      <Textarea
        name="description"
        value={formData.description || ''}
        onChange={handleChange}
        placeholder="Review description"
        required
      />
      <div className="flex justify-end space-x-2">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit">Submit</Button>
      </div>
    </form>
  );
};

const ReviewList = () => {
  const [reviews, setReviews] = useState([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = () => {
    fetch('http://localhost:3001/reviews')
      .then(response => response.json())
      .then(data => setReviews(data))
      .catch(error => console.error('Error fetching reviews:', error));
  };

  const handleCreate = (newReview) => {
    fetch('http://localhost:3001/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReview),
    })
      .then(response => response.json())
      .then(() => {
        fetchReviews();
        setIsCreateDialogOpen(false);
      })
      .catch(error => console.error('Error creating review:', error));
  };

  const handleEdit = (updatedReview) => {
    fetch(`http://localhost:3001/reviews/${updatedReview.review_id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedReview),
    })
      .then(response => response.json())
      .then(() => {
        fetchReviews();
        setEditingReview(null);
      })
      .catch(error => console.error('Error updating review:', error));
  };

  const handleDelete = (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      fetch(`http://localhost:3001/reviews/${reviewId}`, { method: 'DELETE' })
        .then(() => fetchReviews())
        .catch(error => console.error('Error deleting review:', error));
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Reviews</h2>
        <Button onClick={() => setIsCreateDialogOpen(true)}>Add Review</Button>
      </div>
      {isCreateDialogOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-4 rounded">
            <h3 className="text-lg font-bold mb-4">Create New Review</h3>
            <ReviewForm onSubmit={handleCreate} onCancel={() => setIsCreateDialogOpen(false)} />
          </div>
        </div>
      )}
      {reviews.length === 0 ? (
        <p className="text-gray-500">No reviews available.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.review_id} className="bg-white shadow-md rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <span className="font-semibold">{review.renter_username}</span>
                  <span className="text-gray-500"> reviewed </span>
                  <span className="font-semibold">{review.rentee_username}</span>
                </div>
                <div className="flex items-center space-x-2">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={i < review.stars ? "text-yellow-400" : "text-gray-300"}>
                      ★
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-2">{review.description}</p>
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  {new Date(review.createdAt).toLocaleDateString()}
                </div>
                <div className="space-x-2">
                  <Button onClick={() => setEditingReview(review)}>Edit</Button>
                  <Button onClick={() => handleDelete(review.review_id)}>Delete</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {editingReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-4 rounded">
            <h3 className="text-lg font-bold mb-4">Edit Review</h3>
            <ReviewForm
              initialData={editingReview}
              onSubmit={handleEdit}
              onCancel={() => setEditingReview(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewList;
