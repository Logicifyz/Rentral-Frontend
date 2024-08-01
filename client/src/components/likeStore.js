// likeStore.js
import create from 'zustand';

const useLikeStore = create((set) => ({
  likedItems: JSON.parse(localStorage.getItem('likedItems')) || {},
  likeItem: (userId, item) => set((state) => {
    const userLikes = state.likedItems[userId] || [];
    const updatedLikes = { ...state.likedItems, [userId]: [...userLikes, item] };
    localStorage.setItem('likedItems', JSON.stringify(updatedLikes));
    return { likedItems: updatedLikes };
  }),
  unlikeItem: (userId, itemId) => set((state) => {
    const userLikes = state.likedItems[userId] || [];
    const updatedLikes = {
      ...state.likedItems,
      [userId]: userLikes.filter(item => item.listing_id !== itemId),
    };
    localStorage.setItem('likedItems', JSON.stringify(updatedLikes));
    return { likedItems: updatedLikes };
  }),
}));

export default useLikeStore;
