import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ItemCard from './ItemCard';
import useOtherUserStore from './otheruserStore'; // Adjust import based on actual file structure
import useLikeStore from '../components/likeStore';
import useUserStore from '../components/userStore';
import ReportModal from './ReportModal'; // Import the ReportModal component

const OtherProfileViewListings = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [reportListingId, setReportListingId] = useState(null); // State to manage the report modal

  const otherUser = useOtherUserStore((state) => state.otherUser);
  const user = useUserStore((state) => state.user);
  const { likedItems, likeItem, unlikeItem } = useLikeStore();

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

  const handleLike = (item) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const isLiked = (likedItems[user.userID] || []).some((likedItem) => likedItem.listing_id === item.listing_id);
    if (isLiked) {
      unlikeItem(user.userID, item.listing_id);
    } else {
      likeItem(user.userID, item);
    }
  };

  const handleReport = (listingId) => {
    if (user) {
      setReportListingId(listingId); // Trigger the report modal
    } else {
      navigate('/login');
    }
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  const closeReportModal = () => {
    setReportListingId(null);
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
                showActions={false} // No edit/delete actions allowed in other profiles
                onReport={() => handleReport(item.listing_id)} // Pass the handleReport function
                isLoggedIn={!!user}
                userId={user ? user.userID : null}
                onLike={handleLike}
                isLiked={user ? (likedItems[user.userID] || []).some((likedItem) => likedItem.listing_id === item.listing_id) : false}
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

        {reportListingId && (
          <ReportModal
            isOpen={!!reportListingId}
            onClose={closeReportModal}
            listingId={reportListingId}
          />
        )}
      </div>
    </div>
  );
};

export default OtherProfileViewListings;
