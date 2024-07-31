// likeStore.js
import create from 'zustand';

const useLikeStore = create((set) => ({
  likedItems: {},
  likeItem: (userId, item) => set((state) => {
    const userLikes = state.likedItems[userId] || [];
    return {
      likedItems: {
        ...state.likedItems,
        [userId]: [...userLikes, item],
      },
    };
  }),
  unlikeItem: (userId, listingId) => set((state) => {
    const userLikes = state.likedItems[userId] || [];
    return {
      likedItems: {
        ...state.likedItems,
        [userId]: userLikes.filter((item) => item.listing_id !== listingId),
      },
    };
  }),
}));

export default useLikeStore;
