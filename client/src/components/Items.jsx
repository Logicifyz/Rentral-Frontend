import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Item = () => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const response = await axios.get('http://localhost:3001/items'); // Ensure this matches your backend
      setItems(response.data);
    } catch (error) {
      console.error('Error fetching items:', error);
    }
  };

  const addItem = async () => {
    try {
      const newItem = { name, description, price, imageUrl };
      const response = await axios.post('http://localhost:3001/items', newItem); // Ensure this matches your backend
      setItems([...items, response.data]);
      setName('');
      setDescription('');
      setPrice('');
      setImageUrl('');
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const updateItem = async (id) => {
    try {
      const updatedItem = { name, description, price, imageUrl };
      const response = await axios.patch(`http://localhost:3001/items/${id}`, updatedItem); // Ensure this matches your backend
      setItems(items.map(item => (item.id === id ? response.data : item)));
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  const deleteItem = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/items/${id}`); // Ensure this matches your backend
      setItems(items.filter(item => item.id !== id));
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  return (
    <div>
      <h1>Item Gallery</h1>
      <ul>
        {Array.isArray(items) ? (
          items.map(item => (
            <li key={item.id}>
              <h2>{item.name}</h2>
              <p>{item.description}</p>
              <p>{item.price}</p>
              <img src={item.imageUrl} alt={item.name} />
              <button onClick={() => deleteItem(item.id)}>Delete</button>
              <button onClick={() => updateItem(item.id)}>Update</button>
            </li>
          ))
        ) : (
          <p>No items available</p>
        )}
      </ul>

      <h2>Add Item</h2>
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="text"
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <input
        type="number"
        placeholder="Price"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
      />
      <input
        type="text"
        placeholder="Image URL"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
      />
      <button onClick={addItem}>Add Item</button>
    </div>
  );
};

export default Item;
