import React from 'react';
import { useNavigate } from 'react-router-dom';
import ReviewForm from './ReviewForm';

const CreateReviewPage = () => {
  const navigate = useNavigate();

  const handleSubmitSuccess = () => {
    // Show a success message
    alert('Review created successfully!');
    // Redirect to the reviews list page
    navigate('/reviews');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8">Create New Review</h1>
      <ReviewForm onSubmitSuccess={handleSubmitSuccess} />
    </div>
  );
};

export default CreateReviewPage;