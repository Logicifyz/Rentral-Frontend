import {create} from 'zustand';

const useUserStore = create((set) => ({
  user: null,
  setUser: (loggedInUser) => set({ user: loggedInUser }),
  clearUser: () => set({ user: null }),
}));

export default useUserStore;