import React, { useEffect, useState } from 'react';
import ItemCard from './ItemCard';
import useLikeStore from '../components/likeStore';
import useUserStore from '../components/userStore';
import ReportModal from './ReportModal'; // Import the ReportModal component

const Likes = () => {
  const { likedItems, unlikeItem, setLikedItems } = useLikeStore();
  const user = useUserStore((state) => state.user); // Get logged-in user
  const [reportListingId, setReportListingId] = useState(null); // State to manage the report modal

  useEffect(() => {
    const storedLikes = JSON.parse(localStorage.getItem('likedItems')) || {};
    if (user && storedLikes[user.userID]) {
      setLikedItems(user.userID, storedLikes[user.userID]);
    }
  }, [user, setLikedItems]);

  const userLikes = likedItems[user?.userID] || [];

  const handleReport = (listingId) => {
    if (user) {
      setReportListingId(listingId); // Trigger the report modal
    } else {
      navigate('/login');
    }
  };

  const closeReportModal = () => {
    if (reportListingId) {
      unlikeItem(user.userID, reportListingId); // Unlike the item when reported
    }
    setReportListingId(null); // Close the modal
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Liked Items</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {userLikes.length > 0 ? (
          userLikes.map((item) => (
            <ItemCard
              key={item.listing_id}
              item={item}
              onLike={() => unlikeItem(user.userID, item.listing_id)}
              isLiked={true} // Always liked in this view
              showActions={false} // Hide edit/delete actions in likes view
              onReport={() => handleReport(item.listing_id)} // Pass the handleReport function
              isLoggedIn={!!user} // Ensure the user is logged in to report
              userId={user ? user.userID : null}
            />
          ))
        ) : (
          <p className="col-span-full">No liked items found.</p>
        )}
      </div>

      {reportListingId && (
        <ReportModal
          isOpen={!!reportListingId}
          onClose={closeReportModal}
          listingId={reportListingId}
        />
      )}
    </div>
  );
};

export default Likes;
