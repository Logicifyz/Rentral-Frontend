import React from 'react';

const ReviewItem = ({ review, onEdit, onDelete }) => {
  return (
    <div className="bg-white shadow rounded-lg p-4 flex justify-between items-center">
      <div>
        <h2 className="text-xl font-bold">{review.title}</h2>
        <p className="text-gray-700">{review.description}</p>
        <div className="text-yellow-400">
          {'★'.repeat(review.rating)}
          {'☆'.repeat(5 - review.rating)}
        </div>
        {review.image && (
          <img
            src={review.image}
            alt={review.title}
            className="w-32 h-32 object-cover rounded-lg mt-2"
          />
        )}
      </div>
      <div className="flex space-x-2">
        <button
          onClick={onEdit}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default ReviewItem;
