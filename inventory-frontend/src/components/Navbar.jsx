import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { cartService } from '../services/cartService';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

useEffect(() => {
  if (user?.role === 'CUSTOMER') {
    fetchCartCount();
    
    // Listen for cart updates
    const handleCartUpdate = () => {
      fetchCartCount();
    };
    
    window.addEventListener('cartUpdated', handleCartUpdate);
    
    return () => {
      window.removeEventListener('cartUpdated', handleCartUpdate);
    };
  }
}, [user, location]);

  const fetchCartCount = async () => {
    try {
      const items = await cartService.getCartItems();
      setCartCount(items.length);
    } catch (err) {
      console.error('Failed to fetch cart count', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white dark:bg-dark-card shadow-lg border-b border-gray-200 dark:border-dark-border sticky top-0 z-50">
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-xl">I</span>
            </div>
            <span className="text-2xl font-bold text-gray-800 dark:text-white">
              Inventory<span className="text-primary-500">Pro</span>
            </span>
          </Link>
          
          {/* Navigation Links */}
          <div className="flex items-center space-x-8">
            <Link 
  to="/dashboard" 
  className="text-gray-700 dark:text-dark-text hover:text-primary-500 dark:hover:text-primary-400 font-medium transition-colors"
>
  {user?.role === 'CUSTOMER' ? 'Home' : 'Dashboard'}
</Link>
            <Link 
              to="/products" 
              className="text-gray-700 dark:text-dark-text hover:text-primary-500 dark:hover:text-primary-400 font-medium transition-colors"
            >
              Products
            </Link>
            {user?.role === 'ADMIN' && (
              <>
                <Link 
                  to="/analytics" 
                  className="text-gray-700 dark:text-dark-text hover:text-primary-500 dark:hover:text-primary-400 font-medium transition-colors"
                >
                  Analytics
                </Link>
                <Link 
                  to="/users" 
                  className="text-gray-700 dark:text-dark-text hover:text-primary-500 dark:hover:text-primary-400 font-medium transition-colors"
                >
                  Users
                </Link>
              </>
            )}
            {user?.role === 'CUSTOMER' && (
              <Link 
                to="/orders" 
                className="text-gray-700 dark:text-dark-text hover:text-primary-500 dark:hover:text-primary-400 font-medium transition-colors"
              >
                My Orders
              </Link>
            )}
            
            {/* Cart Icon - Only for Customers */}
            {user?.role === 'CUSTOMER' && (
              <Link 
                to="/cart" 
                className="relative p-2 rounded-lg bg-gray-100 dark:bg-dark-bg hover:bg-gray-200 dark:hover:bg-dark-border transition-colors"
              >
                <svg className="w-6 h-6 text-gray-700 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-dark-bg hover:bg-gray-200 dark:hover:bg-dark-border transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? (
                <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"></path>
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path>
                </svg>
              )}
            </button>
            
            {/* User Menu */}
            <div className="flex items-center space-x-4 border-l border-gray-200 dark:border-dark-border pl-6">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-800 dark:text-white">
                  {user?.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-dark-muted">
                  {user?.role}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;