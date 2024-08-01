import { create } from 'zustand';

const useUserStore = create((set) => ({
  user: null,
  headerVisible: true, // Initialize header visibility state
  setUser: (loggedInUser) => {
    set({ user: loggedInUser });
    localStorage.setItem('user', JSON.stringify(loggedInUser)); // Store user in localStorage
  },
  clearUser: () => {
    set({ user: null, headerVisible: true }); // Reset header visibility on user clear
    localStorage.removeItem('user'); // Remove user from localStorage
  },
  updateUser: (updatedUser) => {
    set({ user: updatedUser });
    localStorage.setItem('user', JSON.stringify(updatedUser)); // Update user in localStorage
  },
  setHeaderVisible: (visible) => set({ headerVisible: visible }), // Add function to set header visibility
}));

// Initialize the store with data from localStorage on app load
const storedUser = localStorage.getItem('user');
if (storedUser) {
  useUserStore.setState({ user: JSON.parse(storedUser) });
}

export default useUserStore;
