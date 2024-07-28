import React from 'react';
import { Link } from 'react-router-dom';

function ReviewCard({ review, onDelete }) {
  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      {review.image_url && (
        <div className="mb-4">
          <img 
            src={review.image_url} 
            alt="Review" 
            className="w-full h-40 object-cover rounded-md"
          />
        </div>
      )}
      <h2 className="text-xl font-semibold mb-2">{review.title}</h2>
      <p className="text-gray-600 mb-4">{review.description}</p>
      <div className="flex justify-between items-center">
        <span className="text-yellow-500">Rating: {review.rating}/5</span>
        <span className="text-gray-500">Type: {review.reviewed_type}</span>
      </div>
      <div className="mt-4 flex justify-end">
        <Link 
          to={`/edit/${review.id}`}
          className="bg-blue-500 text-white px-4 py-2 rounded mr-2 hover:bg-blue-600"
        >
          Edit
        </Link>
        <button 
          onClick={() => onDelete(review.id)}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default ReviewCard;