import React from 'react';
import { useNavigate } from 'react-router-dom';
import ReviewForm from '../components/ReviewForm';

function CreateReviewPage() {
  const navigate = useNavigate();

  const handleCreate = async (formData) => {
    try {
      const response = await fetch('http://localhost:3000/api/reviews', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create review');
      }
      const createdReview = await response.json();
      navigate('/');
    } catch (error) {
      console.error('Error creating review:', error);
      throw error;
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Create New Review</h1>
      <ReviewForm onSubmit={handleCreate} />
    </div>
  );
}

export default CreateReviewPage;