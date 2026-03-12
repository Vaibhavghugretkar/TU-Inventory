import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const token = localStorage.getItem("token");
  const currentUser = authService.getCurrentUser();

  if (token && currentUser) {
    setUser(currentUser);
  } else {
    setUser(null);
  }

  setLoading(false);
}, []);

const login = async (email, password) => {
  try {
    const userData = await authService.login({
      email,
      password
    });

    console.log("Logged in user:", userData);

    // Only set user if token exists
    if (userData?.token) {
      setUser(userData.user);
    }

    return userData;

  } catch (error) {
    console.log("AuthContext login error:", error);
    throw error; // important so Login.jsx catch runs
  }
};

  const register = async (userData) => {
    const newUser = await authService.register(userData);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
