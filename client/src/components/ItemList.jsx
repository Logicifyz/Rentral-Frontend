import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ItemCard from './ItemCard';

const ItemList = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await axios.get('http://localhost:3001/items');
      const itemsWithBase64Images = response.data.map(item => {
        if (item.image) {
          const base64String = btoa(
            new Uint8Array(item.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
          );
          return { ...item, image: base64String };
        }
        return item;
      });
      setItems(itemsWithBase64Images);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
        <h2 className="sr-only">Products</h2>

        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-8">
          {Array.isArray(items) ? (
            items.map(item => (
              <ItemCard key={item.listing_id} item={item} />
            ))
          ) : (
            <p>No items available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemList;
