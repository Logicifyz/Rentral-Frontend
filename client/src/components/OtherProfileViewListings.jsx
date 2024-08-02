import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ItemCard from './ItemCard';
import useOtherUserStore from './otheruserStore'; // Adjust import based on actual file structure

const OtherProfileViewListings = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);

  const otherUser = useOtherUserStore((state) => state.otherUser);

  useEffect(() => {
    if (otherUser?.userID) {
      fetchItems();
    }
  }, [otherUser]);

  const fetchItems = async () => {
    if (!otherUser || !otherUser.userID) return;

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:3001/items/otheruser', { userID: otherUser.userID });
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
      setErrorMessage('Error fetching items!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 h-auto">
        <h2 className="text-2xl font-bold mt-6 mb-4 text-center">Listings</h2>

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
                showActions={false} // No actions allowed
              />
            ))
          ) : (
            <p className="text-left col-span-full">No items available</p>
          )}
        </div>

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
      </div>
    </div>
  );
};

export default OtherProfileViewListings;
