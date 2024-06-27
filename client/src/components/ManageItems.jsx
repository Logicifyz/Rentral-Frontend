import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageItems = () => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);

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

  const addItem = async () => {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    if (image) {
      formData.append('image', image);
    }

    try {
      await axios.post('http://localhost:3001/items', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          console.log(`Upload Progress: ${Math.round((progressEvent.loaded / progressEvent.total) * 100)}%`);
        }
      });
      setName('');
      setDescription('');
      setPrice('');
      setImage(null);
      fetchItems(); // Refresh items list
    } catch (error) {
      console.error('Error adding item:', error);
    }
  };

  const updateItem = async () => {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    if (image) {
      formData.append('image', image);
    }

    try {
      await axios.patch(`http://localhost:3001/items/${editingItemId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          console.log(`Upload Progress: ${Math.round((progressEvent.loaded / progressEvent.total) * 100)}%`);
        }
      });
      setName('');
      setDescription('');
      setPrice('');
      setImage(null);
      setEditingItemId(null);
      fetchItems(); // Refresh items list
    } catch (error) {
      console.error('Error updating item:', error);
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

  const selectItemForUpdate = (item) => {
    setEditingItemId(item.listing_id);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price);
    setImage(null); // Reset image input for new file selection
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-xl font-bold mt-6">Add/Update Item</h2>
      <div className="space-y-2">
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded p-2 w-full"
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border rounded p-2 w-full"
        />
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="border rounded p-2 w-full"
        />
        <input
          type="file"
          onChange={(e) => setImage(e.target.files[0])}
          className="border rounded p-2 w-full"
        />
        <button
          onClick={editingItemId ? updateItem : addItem}
          className={`px-4 py-2 rounded ${editingItemId ? 'bg-blue-500' : 'bg-green-500'} text-white`}
        >
          {editingItemId ? 'Update Item' : 'Add Item'}
        </button>
      </div>

      <h2 className="text-xl font-bold mt-6">Existing Items</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.isArray(items) ? (
          items.map(item => (
            <div key={item.listing_id} className="p-4 border rounded shadow">
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <p>{item.description}</p>
              <p>${item.price}</p>
              {item.image && (
                <img
                  src={`data:image/jpeg;base64,${item.image}`}
                  alt={item.name}
                  className="w-full h-auto"
                />
              )}
              <div className="mt-2">
                <button
                  onClick={() => selectItemForUpdate(item)}
                  className="bg-yellow-500 text-white px-4 py-2 rounded mr-2"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteItem(item.listing_id)}
                  className="bg-red-500 text-white px-4 py-2 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No items available</p>
        )}
      </div>
    </div>
  );
};

export default ManageItems;
