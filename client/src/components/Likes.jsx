import React, { useEffect } from 'react';
import ItemCard from './ItemCard';
import useLikeStore from '../components/likeStore';
import useUserStore from '../components/userStore';

const Likes = () => {
  const { likedItems, unlikeItem, setLikedItems } = useLikeStore();
  const user = useUserStore((state) => state.user); // Get logged-in user

  useEffect(() => {
    const storedLikes = JSON.parse(localStorage.getItem('likedItems')) || {};
    if (user && storedLikes[user.userID]) {
      setLikedItems(user.userID, storedLikes[user.userID]);
    }
  }, [user, setLikedItems]);

  const userLikes = likedItems[user?.userID] || [];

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
            />
          ))
        ) : (
          <p className="col-span-full">No liked items found.</p>
        )}
      </div>
    </div>
  );
};

export default Likes;
