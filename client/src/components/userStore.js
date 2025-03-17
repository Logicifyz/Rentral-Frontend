import { create } from 'zustand';

const storedUser = JSON.parse(localStorage.getItem('user')) || null; // Get user from localStorage
const storedHeaderVisible = JSON.parse(localStorage.getItem('headerVisible')) || true; // Get header visibility state from localStorage

const useUserStore = create((set) => ({
  user: storedUser,
  headerVisible: storedHeaderVisible, // Initialize header visibility state
  setUser: (loggedInUser) => {
    set({ user: loggedInUser });
    localStorage.setItem('user', JSON.stringify(loggedInUser)); // Store user in localStorage
  },
  clearUser: () => {
    set({ user: null, headerVisible: true }); // Reset header visibility on user clear
    localStorage.removeItem('user'); // Remove user from localStorage
    localStorage.setItem('headerVisible', JSON.stringify(true)); // Reset header visibility in localStorage
  },
  updateUser: (updatedUser) => {
    set({ user: updatedUser });
    localStorage.setItem('user', JSON.stringify(updatedUser)); // Update user in localStorage
  },
  setHeaderVisible: (visible) => {
    set({ headerVisible: visible });
    localStorage.setItem('headerVisible', JSON.stringify(visible)); // Update header visibility in localStorage
  },
}));

export default useUserStore;
