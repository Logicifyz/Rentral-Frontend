import React from 'react';

const ItemCard = ({ item, onEdit, onDelete }) => {
  const renderImage = (base64String) => {
    return `data:image/jpeg;base64,${base64String}`;
  };

  return (
    <div className="border rounded shadow p-4">
      <h2 className="text-xl font-semibold">{item.name}</h2>
      <p>{item.description}</p>
      <p>${item.price}</p>
      {item.image && (
        <img
          src={renderImage(item.image)}
          alt={item.name}
          className="w-full h-auto"
        />
      )}
      <div className="mt-2">
        <button
          onClick={() => onEdit(item)}
          className="bg-yellow-500 text-white px-4 py-2 rounded mr-2"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default ItemCard;
