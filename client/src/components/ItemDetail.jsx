import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const ItemDetails = () => {
  const { listing_id } = useParams();
  const [item, setItem] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await axios.get(`http://localhost:3001/items/${listing_id}`);
        const itemData = response.data;
        if (itemData.image) {
          const base64String = btoa(
            new Uint8Array(itemData.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
          );
          itemData.image = base64String;
        }
        setItem(itemData);
      } catch (error) {
        console.error('Error fetching item:', error);
      }
    };

    fetchItem();
  }, [listing_id]);

  if (!item) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex flex-col items-center">
        <div className="w-full md:w-2/3 lg:w-1/2 bg-white shadow-md rounded-lg p-6">
          {item.image && (
            <div className="w-full h-64 overflow-hidden rounded-lg border shadow-lg mb-4">
              <img
                src={`data:image/jpeg;base64,${item.image}`}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <h1 className="text-3xl font-bold mb-2">{item.name}</h1>
          <p className="text-xl font-semibold text-gray-700 mb-2">${item.price}</p>
          <p className="text-md text-gray-700 mb-2">{item.description}</p>
          <p className="text-md text-gray-700 mb-2">Category: {item.category}</p>
          <p className="text-md text-gray-700 mb-2">Community: {item.community}</p>
        </div>
      </div>
    </div>
  );
};

export default ItemDetails;
