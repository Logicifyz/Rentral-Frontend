import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const ItemCard = ({ item, onEdit, onDelete, showActions, onReport, isLoggedIn, userId, onLike, isLiked }) => {
  const navigate = useNavigate();

  const renderImage = (base64String) => {
    return `data:image/jpeg;base64,${base64String}`;
  };

  const handleReportClick = (listingId) => {
    if (isLoggedIn && item.userID !== userId) {
      onReport(listingId);
    } else if (!isLoggedIn) {
      navigate('/login');
    }
  };

  return (
    <div className="border rounded-lg shadow-lg flex flex-col transform transition-transform duration-200 hover:shadow-2xl hover:scale-105 relative" style={{ width: '285px', height: '360px' }}>
      <Link to={`/items/${item.listing_id}`} className="w-full h-2/3 overflow-hidden rounded-t-lg">
        {item.image && (
          <img
            src={renderImage(item.image)}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        )}
      </Link>
      <div className="p-4 bg-white flex-grow flex flex-col justify-between">
        <div>
          <h2 className="text-lg font-semibold">{item.name}</h2>
          <p className="font-bold">${item.price}</p>
          <div className="flex justify-between items-center">
            {onLike && (
              <button
                onClick={() => onLike(item)}
                className={`text-3xl ${isLiked ? 'text-red-500' : 'text-gray-500'}`}
              >
                {isLiked ? '♥' : '♡'}
              </button>
            )}
            {isLoggedIn && item.userID !== userId && (
              <button
                onClick={() => handleReportClick(item.listing_id)}
                className="text-red-500 text-2xl"
              >
                !!
              </button>
            )}
          </div>
        </div>
        {showActions && (
          <div className="mt-2 flex justify-between">
            <button
              onClick={() => onEdit(item)}
              className="bg-green-900 text-white px-4 py-2 rounded"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(item.listing_id)}
              className="bg-red-500 text-white px-4 py-2 rounded"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemCard;
