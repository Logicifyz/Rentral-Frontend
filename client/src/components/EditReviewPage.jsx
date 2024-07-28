import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReviewForm from '../components/ReviewForm';

function EditReviewPage() {
  const [review, setReview] = useState(null);
  const [error, setError] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchReview();
  }, [id]);

  const fetchReview = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/reviews/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch review');
      }
      const data = await response.json();
      setReview(data);
    } catch (error) {
      console.error('Error fetching review:', error);
      setError(error.message);
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const response = await fetch(`http://localhost:3000/api/reviews/${id}`, {
        method: 'PUT',
        body: formData,
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update review');
      }
      const updatedReview = await response.json();
      navigate('/');
    } catch (error) {
      console.error('Error updating review:', error);
      throw error;
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        alert('File is too large. Please choose an image smaller than 10MB.');
        e.target.value = ''; // Clear the file input
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setImage(null);
      setImagePreview(null);
    }
  };

  if (error) return <div className="text-red-500">Error: {error}</div>;
  if (!review) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Review</h1>
      <ReviewForm review={review} onSubmit={handleUpdate} />
    </div>
  );
}

export default EditReviewPage;
