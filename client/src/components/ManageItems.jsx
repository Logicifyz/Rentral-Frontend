import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ManageItems = () => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [community, setCommunity] = useState('');
  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);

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
    if (!name || !description || !price || !category || !community || !image) {
      setErrorMessage('All fields, including the image, are required!');
      setShowErrorModal(true);
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('category', category);
    formData.append('community', community);
    formData.append('image', image);

    try {
      await axios.post('http://localhost:3001/items', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      resetForm();
      fetchItems(); // Refresh items list
    } catch (error) {
      console.error('Error adding item:', error);
      setErrorMessage('Error adding item!');
      setShowErrorModal(true);
    }
  };

  const updateItem = async () => {
    if (!name || !description || !price || !category || !community) {
      setErrorMessage('All fields, including the image, are required!');
      setShowErrorModal(true);
      return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('category', category);
    formData.append('community', community);
    if (image) {
      formData.append('image', image);
    } else if (currentImage) {
      formData.append('image', dataURLtoBlob(`data:image/jpeg;base64,${currentImage}`));
    }

    try {
      await axios.patch(`http://localhost:3001/items/${editingItemId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      resetForm();
      fetchItems(); // Refresh items list
    } catch (error) {
      console.error('Error updating item:', error);
      setErrorMessage('Error updating item!');
      setShowErrorModal(true);
    }
  };

  const deleteItem = async (id) => {
    if (id === editingItemId) {
      setErrorMessage('Cannot delete an item while editing it');
      setShowErrorModal(true);
      return;
    }

    try {
      await axios.delete(`http://localhost:3001/items/${id}`);
      fetchItems(); // Refresh items list
    } catch (error) {
      console.error('Error deleting item:', error);
      setErrorMessage('Error deleting item!');
      setShowErrorModal(true);
    }
  };

  const selectItemForUpdate = (item) => {
    setEditingItemId(item.listing_id);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price);
    setCategory(item.category);
    setCommunity(item.community);
    setCurrentImage(item.image);
    setImage(null); // Reset image input for new file selection
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setCommunity('');
    setImage(null);
    setCurrentImage(null);
    setEditingItemId(null);
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  // Utility function to convert base64 to Blob
  const dataURLtoBlob = (dataurl) => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mt-6 mb-4">Manage Items</h2>
      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <h3 className="text-xl font-bold mb-4">{editingItemId ? 'Update Item' : 'Add Item'}</h3>
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
          <input
            type="text"
            placeholder="Community"
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
          <input
            type="file"
            onChange={(e) => setImage(e.target.files[0])}
            className="border rounded p-2 w-full"
            required={!currentImage}
          />
          {currentImage && !image && (
            <img
              src={`data:image/jpeg;base64,${currentImage}`}
              alt="Current"
              className="w-full h-auto mt-2 rounded"
              style={{ height: '200px' }}
            />
          )}
          <button
            onClick={editingItemId ? updateItem : addItem}
            className={`px-4 py-2 rounded ${editingItemId ? 'bg-blue-500' : 'bg-green-500'} text-white`}
          >
            {editingItemId ? 'Update Item' : 'Add Item'}
          </button>
        </div>
      </div>

      <h2 className="text-2xl font-bold mt-6 mb-4">Existing Items</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.isArray(items) ? (
          items.map(item => (
            <div
              key={item.listing_id}
              className="p-4 border rounded-lg shadow-lg transform transition-transform duration-200 hover:shadow-2xl hover:scale-105"
              style={{ width: '240px', height: '360px' }}
            >
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <p>{item.description}</p>
              <p>${item.price}</p>
              {item.image && (
                <img
                  src={`data:image/jpeg;base64,${item.image}`}
                  alt={item.name}
                  className="w-full object-cover rounded-lg"
                  style={{ height: '200px', width: '100%' }}
                />
              )}
              <div className="mt-2">
                <button
                  onClick={() => selectItemForUpdate(item)}
                  className="bg-green-500 text-white px-4 py-2 rounded mr-2"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteItem(item.listing_id)}
                  className="bg-red-500 text-white px-4 py-2 rounded"
                  disabled={editingItemId === item.listing_id}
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

      {showErrorModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-4 rounded shadow-lg max-w-sm mx-auto">
            <h2 className="text-xl font-bold mb-4">Error</h2>
            <p>{errorMessage}</p>
            <button
              onClick={closeErrorModal}
              className="mt-4 px-4 py-2 bg-green-700 text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageItems;
