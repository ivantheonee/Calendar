// client/src/context/AuthContext.js

import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

// 1. Create the context
const AuthContext = createContext();

// 2. Create the provider component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // This effect runs when the 'token' state changes
  useEffect(() => {
    if (token) {
      // If we have a token, store it in localStorage
      localStorage.setItem('token', token);
      // Also set the axios default header so it's sent with every request
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      // If token is null (e.g., on logout), remove it
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Function to handle login
  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
  };

  // Function to handle logout
  const logout = () => {
    setUser(null);
    setToken(null);
  };

  // The value we'll provide to all children
  const value = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!token, // A simple boolean check
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Create a custom hook to use the context (the "straw")
export function useAuth() {
  return useContext(AuthContext);
}