import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ItemCard from './ItemCard';
import EditItemModal from './EditItemModal';
import useUserStore from '../components/userStore';

const ProfileViewListings = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const user = useUserStore((state) => state.user);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/items/user', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const itemsWithBase64Images = response.data.map(item => {
        if (item.images && item.images.length > 0) {
          const base64Images = item.images.map(image =>
            `data:image/jpeg;base64,${btoa(
              new Uint8Array(image.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
            )}`
          );
          return { ...item, images: base64Images };
        }
        return item;
      });
      setItems(itemsWithBase64Images);
    } catch (error) {
      console.error('Error fetching items:', error);
      setErrorMessage('Error fetching items!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (itemId) => {
    setLoading(true);
    try {
      await axios.delete(`http://localhost:3001/items/${itemId}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      fetchItems();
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
    setItemToDelete(id);
    setShowDeleteModal(true);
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

  const closeEditModal = () => {
    setEditingItem(null);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
  };

  const handleSave = async (updatedItem) => {
    console.log('Updated item:', updatedItem);

    if (!updatedItem.listing_id) {
      console.error('Item ID is missing!', updatedItem);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', updatedItem.name);
      formData.append('description', updatedItem.description);
      formData.append('price', updatedItem.price);
      formData.append('category', updatedItem.category);
      formData.append('community', updatedItem.community);
      formData.append('condition', updatedItem.condition);

      if (updatedItem.images) {
        updatedItem.images.forEach((image) => {
          formData.append('images', image);
        });
      }

      const response = await axios.patch(`http://localhost:3001/items/${updatedItem.listing_id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${user.token}`,
        },
      });

      console.log('API response after updating:', response.data);

      // Map the updated image to the correct format
      const updatedItems = response.data;
      if (updatedItems.images && updatedItems.images.length > 0) {
        updatedItems.images = updatedItems.images.map(image =>
          `data:image/jpeg;base64,${btoa(
            new Uint8Array(image.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
          )}`
        );
      }

      // Update the state with the new item data
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.listing_id === updatedItem.listing_id ? updatedItems : item
        )
      );

      setSuccessMessage('Item updated successfully!');
      setShowSuccessModal(true);
      setEditingItem(null);
    } catch (error) {
      console.error('Error updating item:', error);
      setErrorMessage('Error updating item!');
      setShowErrorModal(true);
    }
  };
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 h-auto">
        <h2 className="text-2xl font-bold mt-6 mb-4 text-center">Your Listings</h2>

        <input
          type="text"
          placeholder="Search by name"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border rounded p-2 w-full mb-4"
        />

        {loading && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-4 rounded shadow-lg">
              <h2 className="text-xl font-bold">Loading...</h2>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredItems.length > 0 ? (
            filteredItems.map(item => (
              <ItemCard
                key={item.listing_id}
                item={item}
                onDelete={() => confirmDeleteItem(item.listing_id)}
                onEdit={() => handleEdit(item)}
                showActions={true}
                isLoggedIn={!!user}
                userId={user ? user.userID : null}
              />
            ))
          ) : (
            <p className="text-left col-span-full">No items available</p>
          )}
        </div>

        <EditItemModal
          isOpen={!!editingItem}
          onClose={closeEditModal}
          item={editingItem}
          onSave={handleSave}
        />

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
                  onClick={() => deleteItem(itemToDelete)}
                  className="px-4 py-2 bg-red-500 text-white rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileViewListings;
