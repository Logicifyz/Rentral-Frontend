import React from 'react';

function StarRating({ rating }) {
  const fullStars = '★'.repeat(rating);
  const emptyStars = '☆'.repeat(5 - rating);
  
  return (
    <span className="text-yellow-400 text-xl" title={`${rating} out of 5 stars`}>
      {fullStars}{emptyStars}
    </span>
  );
}

export default StarRating;