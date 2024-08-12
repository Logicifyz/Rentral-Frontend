import {create} from 'zustand';

const useSessionStore = create((set) => ({
    sessionExpiring: false,
    setSessionExpiring: (expiring) => set({ sessionExpiring: expiring }),
}));

export default useSessionStore;

