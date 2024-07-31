import React from 'react';
import ReviewCard from './ReviewCard';

function ReviewList({ reviews, onDelete }) {
  if (!Array.isArray(reviews)) {
    return null; // or you can return some fallback UI
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {reviews.map(review => (
        <ReviewCard 
          key={review.id} 
          review={review} 
          onDelete={onDelete} 
        />
      ))}
    </div>
  );
}

export default ReviewList;