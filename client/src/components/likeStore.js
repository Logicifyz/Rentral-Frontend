import { create } from 'zustand';

const useLikeStore = create((set) => {
  const storedLikes = JSON.parse(localStorage.getItem('likedItems')) || {};

  return {
    likedItems: storedLikes,
    likeItem: (userId, item) => set((state) => {
      const updatedLikes = { ...state.likedItems };
      if (!updatedLikes[userId]) {
        updatedLikes[userId] = [];
      }
      updatedLikes[userId].push(item);
      localStorage.setItem('likedItems', JSON.stringify(updatedLikes));
      return { likedItems: updatedLikes };
    }),
    unlikeItem: (userId, itemId) => set((state) => {
      const updatedLikes = { ...state.likedItems };
      if (updatedLikes[userId]) {
        updatedLikes[userId] = updatedLikes[userId].filter((item) => item.listing_id !== itemId);
      }
      localStorage.setItem('likedItems', JSON.stringify(updatedLikes));
      return { likedItems: updatedLikes };
    }),
    setLikedItems: (userId, items) => set((state) => {
      const updatedLikes = { ...state.likedItems, [userId]: items };
      localStorage.setItem('likedItems', JSON.stringify(updatedLikes));
      return { likedItems: updatedLikes };
    }),
    removeDeletedItem: (itemId) => set((state) => {
      const updatedLikes = { ...state.likedItems };
      for (const userId in updatedLikes) {
        updatedLikes[userId] = updatedLikes[userId].filter((item) => item.listing_id !== itemId);
      }
      localStorage.setItem('likedItems', JSON.stringify(updatedLikes));
      return { likedItems: updatedLikes };
    }),
  };
});

export default useLikeStore;
