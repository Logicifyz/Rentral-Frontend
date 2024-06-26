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

  const deleteItem = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/items/${id}`);
      fetchItems(); // Refresh items list
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Item Gallery</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.isArray(items) ? (
          items.map(item => (
            <ItemCard
              key={item.id}
              item={item}
              onEdit={() => {}}
              onDelete={deleteItem}
            />
          ))
        ) : (
          <p>No items available</p>
        )}
      </div>
    </div>
  );
};

export default ItemList;
