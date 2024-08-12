import React from 'react';
import { Star, Edit2, Trash2, User } from 'lucide-react';

function ReviewCard({ review, onUpdate, onDelete, currentUserID }) {
  const {
    reviewID,
    orderID,
    title,
    rating,
    reviewText,
    itemCondition,
    communicationWithOwner,
    reviewDate,
    image,
    reviewerUsername,
    revieweeUsername,
    itemName,
    reviewerProfilePic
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
        <div className="flex items-center">
          {reviewerProfilePic ? (
            <img src={reviewerProfilePic} alt={reviewerUsername} className="w-10 h-10 rounded-full mr-3" />
          ) : (
            <User className="w-10 h-10 rounded-full mr-3 bg-gray-200 p-2" />
          )}
          <div>
            <p className="font-semibold">{reviewerUsername}</p>
            <p className="text-sm text-gray-500">{formatDate(reviewDate)}</p>
          </div>
        </div>
        <div className="flex items-center">
          <span className="text-xl font-bold mr-1">{rating}</span>
          <Star className="w-5 h-5 text-yellow-400 fill-current" />
        </div>
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-2">Order #{orderID} | Item: {itemName}</p>
      <p className="text-sm text-gray-600 mb-4">Reviewee: {revieweeUsername}</p>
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