import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ItemCard from './ItemCard';
import useUserStore from '../components/userStore'; // Import user store

const ManageItems = () => {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [community, setCommunity] = useState('');
  const [condition, setCondition] = useState('');
  const [image, setImage] = useState(null);
  const [currentImage, setCurrentImage] = useState(null);
  const [editingItemId, setEditingItemId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const user = useUserStore((state) => state.user); // Get logged-in user

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/items/user', {
        headers: { Authorization: `Bearer ${user.token}` } // Include the token in the headers
      });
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
    } finally {
      setLoading(false);
    }
  };

  const addItem = async () => {
    if (!name || !description || !price || !category || !community || !condition || !image) {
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
    formData.append('condition', condition);
    formData.append('image', image);
  
    setLoading(true);
    try {
      await axios.post('http://localhost:3001/items', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}` // Include the token in the headers
        }
      });
      resetForm();
      fetchItems(); // Refresh items list
      setSuccessMessage('Item added successfully!');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error adding item:', error);
      setErrorMessage('Error adding item!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };
  

  const updateItem = async () => {
    if (!name || !description || !price || !category || !community || !condition) {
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
    formData.append('condition', condition);
    if (image) {
      formData.append('image', image);
    } else if (currentImage) {
      formData.append('image', dataURLtoBlob(`data:image/jpeg;base64,${currentImage}`));
    }
  
    setLoading(true);
    try {
      await axios.patch(`http://localhost:3001/items/${editingItemId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}` // Include the token in the headers
        }
      });
      resetForm();
      fetchItems(); // Refresh items list
      setSuccessMessage('Item updated successfully!');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error updating item:', error);
      setErrorMessage('Error updating item!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };
  

  const deleteItem = async () => {
    if (!itemToDelete) {
      return;
    }
  
    setLoading(true);
    try {
      await axios.delete(`http://localhost:3001/items/${itemToDelete}`, {
        headers: { Authorization: `Bearer ${user.token}` } // Include the token in the headers
      });
      fetchItems(); // Refresh items list
      setSuccessMessage('Item deleted successfully!');
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error deleting item:', error);
      setErrorMessage('Error deleting item!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };
  

  const confirmDeleteItem = (id) => {
    if (id === editingItemId) {
      setErrorMessage('Cannot delete an item while editing it');
      setShowErrorModal(true);
      return;
    }
    setItemToDelete(id);
    setShowDeleteModal(true);
  };

  const selectItemForUpdate = (item) => {
    setEditingItemId(item.listing_id);
    setName(item.name);
    setDescription(item.description);
    setPrice(item.price);
    setCategory(item.category);
    setCommunity(item.community);
    setCondition(item.condition);
    setCurrentImage(item.image);
    setImage(null); // Reset image input for new file selection
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('');
    setCommunity('');
    setCondition('');
    setImage(null);
    setCurrentImage(null);
    setEditingItemId(null);
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setItemToDelete(null);
  };

  const handleSearch = () => {
    const search = searchTerm.trim().toLowerCase();
    const filtered = items.filter(item =>
      item.name.toLowerCase().includes(search)
    );
    setFilteredItems(filtered);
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

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mt-6 mb-4 text-center">Manage Listing</h2>
      <div className="bg-white shadow-md rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
          <input
            type="number"
            placeholder="Price/Hr"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="border rounded p-2 w-full"
            required
          />
        </div>
        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border rounded p-2 w-full mt-4"
          required
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border rounded p-2 w-full"
            required
          >
            <option value="" disabled>Select Category</option>
            <option value="Devices">Devices</option>
            <option value="Gaming">Gaming</option>
            <option value="Mobility">Mobility</option>
            <option value="Cooking appliance">Cooking appliance</option>
            <option value="Home appliances">Home appliances</option>
            <option value="Utility Tools">Utility Tools</option>
            <option value="Hobbies and Toys">Hobbies and Toys</option>
            <option value="Sports equipment">Sports equipment</option>
            <option value="Pet Supplies">Pet Supplies</option>
          </select>
          <select
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            className="border rounded p-2 w-full"
            required
          >
            <option value="" disabled>Select Community</option>
            <option value="Ang Mo Kio">Ang Mo Kio</option>
            <option value="Hougang">Hougang</option>
            <option value="Serangoon">Serangoon</option>
            <option value="SengKang">SengKang</option>
            <option value="Bedok">Bedok</option>
            <option value="Yishun">Yishun</option>
          </select>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="border rounded p-2 w-full"
            required
          >
            <option value="" disabled>Select Condition</option>
            <option value="New">New</option>
            <option value="Lightly Used">Lightly Used</option>
            <option value="Used">Used</option>
            <option value="Heavily Used">Heavily Used</option>
          </select>
        </div>
        <input
          type="file"
          onChange={(e) => setImage(e.target.files[0])}
          className="border rounded p-2 w-full mt-4"
          required={!currentImage}
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={editingItemId ? updateItem : addItem}
            className="px-4 py-2 rounded bg-green-900 text-white"
          >
            {editingItemId ? 'Update Item' : 'List Item'}
          </button>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">
            <h2 className="text-xl font-bold">Loading...</h2>
          </div>
        </div>
      )}

      {/* <h2 className="text-xl font-bold mb-4 text-center">Search Items</h2>
      <input
        type="text"
        placeholder="Search by name"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="border rounded p-2 w-full mb-4"
      />

      <h2 className="text-xl font-bold mb-4 text-center">Your Items</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <ItemCard
              key={item.listing_id}
              item={item}
              onEdit={selectItemForUpdate}
              onDelete={() => confirmDeleteItem(item.listing_id)}
              showActions={true}
            />
          ))
        ) : (
          <p className="text-left">No items available</p>
        )}
      </div> */}

      {showErrorModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg max-w-sm mx-auto">
            <h2 className="text-xl font-bold mb-4">Error</h2>
            <p>{errorMessage}</p>
            <button
              onClick={closeErrorModal}
              className="mt-4 px-4 py-2 bg-green-900 text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg max-w-sm mx-auto">
            <h2 className="text-xl font-bold mb-4">Success</h2>
            <p>{successMessage}</p>
            <button
              onClick={closeSuccessModal}
              className="mt-4 px-4 py-2 bg-green-900 text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg max-w-sm mx-auto">
            <h2 className="text-xl font-bold mb-4">Confirm Delete</h2>
            <p>Are you sure you want to delete this item?</p>
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 bg-gray-500 text-white rounded"
              >
                Cancel
              </button>
              <button
                onClick={deleteItem}
                className="px-4 py-2 bg-red-500 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageItems;
