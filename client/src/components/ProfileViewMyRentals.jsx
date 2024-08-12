import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ItemCard from './ItemCard';
import ReportModal from './ReportModal';
import useUserStore from '../components/userStore';
import useLikeStore from '../components/likeStore';

const ProfileViewMyRentals = () => {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [reportListingId, setReportListingId] = useState(null);

  const user = useUserStore((state) => state.user);
  const { likedItems, likeItem, unlikeItem } = useLikeStore();

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:3001/orders/user/${user.userID}/active-rentals`);
      if (response.data && Array.isArray(response.data)) {
        const rentalsWithBase64Images = response.data.map(rental => {
          if (rental.item.images && rental.item.images.length > 0) {
            const base64Images = rental.item.images.map(image =>
              `data:image/jpeg;base64,${btoa(
                new Uint8Array(image.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
              )}`
            );
            return { ...rental, item: { ...rental.item, images: base64Images } };
          }
          return rental;
        });
        setRentals(rentalsWithBase64Images);
      } else {
        console.error('Response data is not an array:', response.data);
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error fetching active rentals:', error);
      setErrorMessage('Error fetching active rentals!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = (item) => {
    if (!user) {
      return;
    }

    const isLiked = (likedItems[user.userID] || []).some((likedItem) => likedItem.listing_id === item.listing_id);
    if (isLiked) {
      unlikeItem(user.userID, item.listing_id);
    } else {
      likeItem(user.userID, item);
    }
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4 text-center">My Rentals</h2>
      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">
            <h2 className="text-xl font-bold">Loading...</h2>
          </div>
        </div>
      )}

      {showErrorModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">
            <h2 className="text-xl font-bold">Error</h2>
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
          onClose={() => setReportListingId(null)}
          listingId={reportListingId}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {rentals.length > 0 ? (
          rentals.map(rental => (
            <ItemCard
              key={rental.orderid}
              item={rental.item}
              showActions={false}
              isLoggedIn={!!user}
              userId={user ? user.userID : null}
              onLike={handleLike}
              isLiked={user ? (likedItems[user.userID] || []).some((likedItem) => likedItem.listing_id === rental.item.listing_id) : false}
              onReport={() => setReportListingId(rental.item.listing_id)}
            />
          ))
        ) : (
          <p className="text-center text-gray-600 col-span-full">No rentals found.</p>
        )}
      </div>
    </div>
  );
};

export default ProfileViewMyRentals;
