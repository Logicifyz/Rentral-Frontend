import React from 'react';
import ReviewItem from './ReviewItem';

const ReviewList = ({ reviews, onEdit, onDelete }) => {
  return (
    <div className="space-y-4">
      {reviews.length > 0 ? (
        reviews.map(review => (
          <ReviewItem
            key={review.reviewID}
            review={review}
            onEdit={() => onEdit(review)}
            onDelete={() => onDelete(review.reviewID)}
          />
        ))
      ) : (
        <p className="text-center text-gray-500">No reviews available.</p>
      )}
    </div>
  );
};

export default ReviewList;
