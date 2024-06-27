import React from 'react';
import { Link } from 'react-router-dom';

const ItemCard = ({ item }) => {
  const renderImage = (base64String) => {
    return `data:image/jpeg;base64,${base64String}`;
  };

  return (
    <Link
      to={`/items/${item.listing_id}`}
      className="border rounded-lg shadow-lg flex flex-col transform transition-transform duration-200 hover:shadow-2xl hover:scale-105"
      style={{ width: '285px', height: '360px' }}  // Set dimensions here
    >
      <div className="w-full h-2/3 overflow-hidden rounded-t-lg">
        {item.image && (
          <img
            src={renderImage(item.image)}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="p-4 bg-white flex-grow flex flex-col justify-between">
        <div>
          <h2 className="text-lg font-semibold">{item.name}</h2>
          <p className="font-bold">${item.price}</p>
        </div>
      </div>
    </Link>
  );
};

export default ItemCard;
