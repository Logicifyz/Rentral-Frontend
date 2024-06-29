// components/userStore.js
import create from 'zustand';

const useUserStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  setUser: (loggedInUser) => {
    set({ user: loggedInUser });
    localStorage.setItem('user', JSON.stringify(loggedInUser));
  },
  clearUser: () => {
    set({ user: null });
    localStorage.removeItem('user');
  },
}));

export default useUserStore;