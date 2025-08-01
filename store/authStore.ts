import { create } from 'zustand';

// Define the shape of your authentication state
interface AuthState {
  isLoggedIn: boolean;
  userEmail: string | null;
  login: (email: string) => void;
  logout: () => void;
}

// Function to get initial state from localStorage
const getInitialAuthState = (): { isLoggedIn: boolean; userEmail: string | null } => {
  if (typeof window !== 'undefined') {
    const storedState = localStorage.getItem('auth-state');
    if (storedState) {
      try {
        const parsedState = JSON.parse(storedState);
        return {
          isLoggedIn: parsedState.isLoggedIn || false,
          userEmail: parsedState.userEmail || null,
        };
      } catch (e) {
        console.error("Failed to parse auth state from localStorage", e);
        return { isLoggedIn: false, userEmail: null };
      }
    }
  }
  return { isLoggedIn: false, userEmail: null };
};

// Create the Zustand store
export const useAuthStore = create<AuthState>((set) => ({
  ...getInitialAuthState(), // Load initial state from localStorage
  login: (email: string) => set({ isLoggedIn: true, userEmail: email }),
  logout: () => set({ isLoggedIn: false, userEmail: null }),
}));

// Subscribe to state changes and persist to localStorage
useAuthStore.subscribe((state) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth-state', JSON.stringify({
      isLoggedIn: state.isLoggedIn,
      userEmail: state.userEmail,
    }));
  }
});
