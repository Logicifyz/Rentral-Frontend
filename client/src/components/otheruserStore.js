import { create } from 'zustand';

const useOtherUserStore = create((set) => ({
  otherUser: null,
  setOtherUser: (user) => {
    set({ otherUser: user });
    localStorage.setItem('otherUser', JSON.stringify(user)); // Store other user in localStorage
  },
  clearOtherUser: () => {
    set({ otherUser: null });
    localStorage.removeItem('otherUser'); // Remove other user from localStorage
  },
}));

// Initialize the store with data from localStorage on app load
const storedOtherUser = localStorage.getItem('otherUser');
if (storedOtherUser) {
  useOtherUserStore.setState({ otherUser: JSON.parse(storedOtherUser) });
}

export default useOtherUserStore;
