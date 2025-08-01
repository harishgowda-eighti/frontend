// frontend/src/app/page.tsx
// (This is the content you got from the previous response, slightly adjusted for Next.js App Router)
"use client"; // This line is crucial for client-side components in Next.js App Router

import React, { useState } from 'react';
import { create } from 'zustand';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { useEffect } from 'react';

//const router = useRouter();

// Zustand store for managing login state
interface AuthState {
  isLoggedIn: boolean;
  userEmail: string | null;
  login: (email: string) => void;
  logout: () => void;
}

/*const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: false,
  userEmail: null,
  login: (email: string) => set({ isLoggedIn: true, userEmail: email }),
  logout: () => set({ isLoggedIn: false, userEmail: null }),
}));*/

// Main App component
const Page: React.FC = () => { // Renamed from App to Page for Next.js App Router
  const { isLoggedIn, userEmail, login, logout } = useAuthStore();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false); // New loading state
  const router = useRouter();

  // Inside the App component, alongside other event handlers
const handleAccessVMService = () => {
    router.push('/vm-service'); // Navigate to the new VM Service page
  };
  // Handle login attempt with actual API call to FastAPI backend
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setIsLoading(true); // Start loading

    if (!email || !password) {
      setError('Please enter both email and password.');
      setIsLoading(false); // End loading
      return;
    }

    try {
      // IMPORTANT: Replace with your actual FastAPI backend URL and login endpoint
      const response = await fetch('http://localhost:8000/api/login', { // Assuming FastAPI runs on port 8000
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        // Assuming your FastAPI returns a success message or user data on successful login
        if (data.message === 'Login successful' || data.token) { // Adjust based on your actual backend response
          login(email); // Update Zustand store
          setMessage('Login successful!');
          setEmail('');
          setPassword('');
        } else {
          // Handle cases where backend indicates failure but response.ok is true (e.g., specific error codes in body)
          setError(data.detail || 'Login failed. Please check your credentials.');
        }
      } else {
        // Handle HTTP errors (e.g., 401 Unauthorized, 400 Bad Request)
        const errorData = await response.json();
        setError(errorData.detail || 'Login failed. Please try again.');
      }
    } catch (err) {
      console.error('Network or unexpected error:', err);
      setError('Could not connect to the server. Please try again later.');
    } finally {
      setIsLoading(false); // End loading regardless of success or failure
    }
  };

  // Simulate a logout action
  const handleLogout = () => {
    logout();
    setMessage('You have been logged out.');
  };

  // Placeholder for security considerations:
  // CSP Headers: In Next.js App Router, these are typically handled in `next.config.js` or middleware.
  // Example for next.config.js (simplified, add to your actual next.config.js):
  // module.exports = {
  //   async headers() {
  //     return [
  //       {
  //         source: '/(.*)',
  //         headers: [
  //           {
  //             key: 'Content-Security-Policy',
  //             value: `default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' http://localhost:8000;`, // Allow connection to your backend
  //           },
  //           {
  //             key: 'X-Content-Type-Options',
  //             value: 'nosniff',
  //           },
  //           {
  //             key: 'X-Frame-Options',
  //             value: 'DENY',
  //           },
  //           {
  //             key: 'X-XSS-Protection',
  //             value: '1; mode=block',
  //           },
  //         ],
  //       },
  //     ];
  //   },
  // };

  // DOMPurify: Used for sanitizing user-generated content before rendering it to prevent XSS.
  // You would install `npm install dompurify` and use it like:
  // import DOMPurify from 'dompurify';
  // const sanitizedHtml = DOMPurify.sanitize(userContent);

  // React Helmet (or Head in Next.js): For managing document head.
  // In Next.js App Router, you use the built-in `head.tsx` or `metadata` exports.
  // For page-specific titles/meta, you can use `next/head` in Page Router or define metadata in App Router layout/page files.
  // Example for App Router in `src/app/layout.tsx` or `src/app/page.tsx`:
  // export const metadata = {
  //   title: 'Login Page',
  //   description: 'Secure login page',
  // };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md transform transition-all duration-300 hover:scale-105">
      <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">
  {isLoggedIn ? 'loading...!' :'Login'}
</h2>

        {message && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-md mb-4 text-sm" role="alert">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md mb-4 text-sm" role="alert">
            {error}
          </div>
        )}

        {isLoggedIn ? (
          <div className="text-center">
            <p className="text-lg text-gray-700 mb-6">You are logged in as <span className="font-semibold">{userEmail}</span>.</p>
            <button
              onClick={handleAccessVMService}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 transition duration-200 ease-in-out transform hover:-translate-y-1 shadow-md">
              Access VM Service
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500 transition duration-150 ease-in-out">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200 ease-in-out transform hover:-translate-y-1 shadow-md"
                disabled={isLoading} // Disable button while loading
              >
                {isLoading ? (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  'Sign in'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Page;