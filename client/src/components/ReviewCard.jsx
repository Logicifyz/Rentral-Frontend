import React from 'react';
import { Star, User, MessageCircle, Package } from 'lucide-react';

function ReviewCard({ review, onUpdate, onDelete, currentUserID }) {
  if (!review) {
    return null; // or return a placeholder component
  }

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
    reviewerProfilePic,
    isFromRenter,
    order
  } = review;

  if (!order) {
    console.error('Order information is missing from the review:', review);
    return null; // or return a placeholder component
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };

  const isReviewer = currentUserID === (isFromRenter ? order.renterId : order.renteeId);

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center">
            {reviewerProfilePic ? (
              <img src={reviewerProfilePic} alt={reviewerUsername} className="w-12 h-12 rounded-full mr-4 border-2 border-green-800 object-cover" />
            ) : (
              <div className="w-12 h-12 rounded-full mr-4 bg-green-100 flex items-center justify-center">
                <User className="w-6 h-6 text-green-800" />
              </div>
            )}
            <div>
              <p className="font-semibold text-lg text-gray-800">{reviewerUsername}</p>
              <p className="text-sm text-gray-500">{formatDate(reviewDate)}</p>
            </div>
          </div>
          <div className="flex items-center bg-green-100 px-3 py-1 rounded-full">
            <span className="text-xl font-bold mr-1 text-green-700">{rating}</span>
            <Star className="w-5 h-5 text-green-800 fill-current" />
          </div>
        </div>
        <div className="flex justify-between">
          <div className="flex-1 pr-4">
            <h3 className="text-xl font-bold mb-2 text-gray-800">{title}</h3>
            <p className="text-sm text-gray-600 mb-2 flex items-center">
              <Package className="w-4 h-4 mr-2 text-gray-400" />
              Order #{orderID} • Item: {itemName}
            </p>
            <p className="text-sm text-gray-600 mb-4 flex items-center">
              <User className="w-4 h-4 mr-2 text-gray-400" />
              Reviewed: {revieweeUsername}
            </p>
            <p className="text-gray-700 mb-6 leading-relaxed">{reviewText}</p>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-sm text-gray-600 mb-2 flex items-center">
                  <Package className="w-4 h-4 mr-2 text-gray-400" />
                  Item Condition
                </h4>
                <p className="text-gray-800">{itemCondition}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-sm text-gray-600 mb-2 flex items-center">
                  <MessageCircle className="w-4 h-4 mr-2 text-gray-400" />
                  Communication
                </h4>
                <p className="text-gray-800">{communicationWithOwner}</p>
              </div>
            </div>
          </div>
          {image && (
            <div className="w-48 h-48 flex-shrink-0">
              <img
                src={image}
                alt="Review"
                className="w-full h-full object-cover rounded-md"
              />
            </div>
          )}
        </div>
      </div>
      {isReviewer && (
        <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
          <button
            onClick={() => onUpdate(reviewID)}
            className="bg-green-800 text-white px-4 py-2 rounded-md hover:bg-green-900 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
          >
            Edit Review
          </button>
          <button
            onClick={() => onDelete(reviewID)}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
          >
            Delete Review
          </button>
        </div>
      )}
    </div>
  );
}

export default ReviewCard;
