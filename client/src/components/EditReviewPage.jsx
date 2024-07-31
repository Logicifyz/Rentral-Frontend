import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReviewForm from './ReviewForm';

const EditReviewPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/reviews/${id}`);
        setReview(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch review');
        setLoading(false);
      }
    };
    fetchReview();
  }, [id]);

  const handleSubmitSuccess = () => {
    // Show a success message
    alert('Review updated successfully!');
    // Redirect to the reviews list page
    navigate('/reviews');
  };

  if (loading) {
    return <div className="text-center mt-8">Loading...</div>;
  }

  if (error) {
    return <div className="text-center mt-8 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8">Edit Review</h1>
      {review && (
        <ReviewForm
          reviewId={id}
          initialData={review}
          onSubmitSuccess={handleSubmitSuccess}
        />
      )}
    </div>
  );
};

export default EditReviewPage;