import React from 'react';

const ItemCard = ({ item }) => {
  const renderImage = (base64String) => {
    return `data:image/jpeg;base64,${base64String}`;
  };

  return (
    <a key={item.listing_id} href="#" className="group">
      <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-lg bg-gray-200 xl:aspect-h-8 xl:aspect-w-7">
        {item.image && (
          <img
            src={renderImage(item.image)}
            alt={item.name}
            className="h-full w-full object-cover object-center group-hover:opacity-75"
          />
        )}
      </div>
      <h3 className="mt-4 text-sm text-gray-700">{item.name}</h3>
      <p className="mt-1 text-lg font-medium text-gray-900">${item.price}</p>
    </a>
  );
};

export default ItemCard;
