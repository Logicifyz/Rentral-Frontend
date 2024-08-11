import React from 'react';
import { Star, Edit2, Trash2 } from 'lucide-react';

function ReviewCard({ review, onUpdate, onDelete, currentUserID }) {
  const {
    reviewID,
    orderID,
    rating,
    reviewText,
    itemCondition,
    communicationWithOwner,
    reviewDate,
    image,
    reviewerUsername,
    revieweeUsername,
    itemName
  } = review;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };

  const isOwner = currentUserID === review.order.renterId;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold">Order #{orderID}</h3>
          <p className="text-sm text-gray-500">Item: {itemName}</p>
          <p className="text-sm text-gray-500">Reviewer: {reviewerUsername}</p>
          <p className="text-sm text-gray-500">Reviewee: {revieweeUsername}</p>
          <p className="text-sm text-gray-500">{formatDate(reviewDate)}</p>
        </div>
        <div className="flex items-center">
          <span className="text-xl font-bold mr-1">{rating}</span>
          <Star className="w-5 h-5 text-yellow-400 fill-current" />
        </div>
      </div>
      {image && (
        <img
          src={image}
          alt="Review"
          className="w-full h-48 object-cover rounded-md mb-4"
        />
      )}
      <p className="text-gray-700 mb-4">{reviewText}</p>
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <h4 className="font-semibold text-sm">Item Condition</h4>
          <p className="text-gray-600">{itemCondition}</p>
        </div>
        <div>
          <h4 className="font-semibold text-sm">Communication</h4>
          <p className="text-gray-600">{communicationWithOwner}</p>
        </div>
      </div>
      {isOwner && (
        <div className="flex justify-end space-x-2">
          <button
            onClick={() => onUpdate(reviewID)}
            className="flex items-center text-blue-500 hover:text-blue-700"
          >
            <Edit2 className="w-4 h-4 mr-1" />
            Edit
          </button>
          <button
            onClick={() => onDelete(reviewID)}
            className="flex items-center text-red-500 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default ReviewCard;