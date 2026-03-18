import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { productService } from '../services/productService';
import { cartService } from '../services/cartService';

const CustomerDashboard = () => {
  const [newProducts, setNewProducts] = useState([]);
  const [categories] = useState(['ELECTRONICS', 'COSMETICS', 'FOOD', 'BEVERAGES']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNewProducts();
  }, [selectedCategory]);

  const fetchNewProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAllProducts();
      // Sort by created date and get latest 8 products
      const sortedProducts = data
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 8);
      
      if (selectedCategory === 'All') {
        setNewProducts(sortedProducts);
      } else {
        setNewProducts(sortedProducts.filter(p => p.category === selectedCategory));
      }
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      await cartService.addToCart(productId, 1);
      alert('Product added to cart!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add to cart');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 overflow-hidden">
        <div className="container mx-auto px-6 py-16">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="text-white">
              <p className="text-sm font-semibold uppercase tracking-wide mb-2">SPRING 2024</p>
              <h1 className="text-5xl font-bold mb-4">
                SHOP <span className="text-yellow-300">SMART</span>
              </h1>
              <p className="text-lg mb-8 opacity-90">
                Discover amazing products at unbeatable prices. Your one-stop shop for everything you need.
              </p>
              <button
                onClick={() => navigate('/products')}
                className="bg-white text-primary-600 font-bold py-3 px-8 rounded-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
              >
                SHOP NOW
              </button>
            </div>
            <div className="hidden md:block">
              <svg className="w-full h-64" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="200" cy="150" r="100" fill="rgba(255,255,255,0.1)" />
                <path d="M150 100 L250 100 L280 150 L250 200 L150 200 L120 150 Z" fill="rgba(255,255,255,0.2)" stroke="white" strokeWidth="2"/>
                <circle cx="200" cy="150" r="60" fill="rgba(255,255,255,0.15)" />
              </svg>
            </div>
          </div>
        </div>
        
        {/* Features Bar */}
        <div className="bg-primary-700 dark:bg-primary-800">
          <div className="container mx-auto px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-white text-center">
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                <span className="font-semibold">SECURE PAYMENT</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                <span className="font-semibold">FREE SHIPPING</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
                <span className="font-semibold">SPECIAL OFFERS</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Products Section */}
      <div className="container mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">NEW PRODUCTS</h2>
            <p className="text-gray-600 dark:text-dark-muted mt-2">Check out our latest arrivals</p>
          </div>
          
          {/* Category Filter */}
          <div className="flex space-x-2">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                selectedCategory === 'All'
                  ? 'bg-primary-500 text-white'
                  : 'bg-white dark:bg-dark-card text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-border'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-primary-500 text-white'
                    : 'bg-white dark:bg-dark-card text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-border'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="text-xl text-gray-600 dark:text-dark-text">Loading products...</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newProducts.map(product => (
              <div
                key={product.id}
                className="bg-white dark:bg-dark-card rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-dark-border group cursor-pointer"
              >
                {/* Product Image */}
                <div className="relative h-56 bg-gray-100 dark:bg-dark-bg overflow-hidden">
                  {product.imageUrl ? (
                    <img
                      src={productService.getImageUrl(product.imageUrl)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onClick={() => navigate('/products')}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-20 h-20 text-gray-300 dark:text-dark-border" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  
                  {/* Badges */}
                  <div className="absolute top-2 right-2 flex flex-col space-y-2">
                    <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                      NEW
                    </span>
                    {product.quantity < 10 && (
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-pulse">
                        SALE
                      </span>
                    )}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 dark:text-white mb-2 line-clamp-2" onClick={() => navigate('/products')}>
                    {product.name}
                  </h3>
                  <div className="flex items-center mb-3">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                        ₹{parseFloat(product.price).toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-dark-muted">
                        {product.quantity} in stock
                      </p>
                    </div>
                    <span className="px-2 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded text-xs font-semibold">
                      {product.category}
                    </span>
                  </div>
                  <button
                    onClick={() => handleAddToCart(product.id)}
                    disabled={product.quantity === 0}
                    className={`w-full py-2.5 rounded-lg font-semibold transition-all ${
                      product.quantity === 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'gradient-primary text-white hover:shadow-lg transform hover:scale-105'
                    }`}
                  >
                    {product.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* View All Button */}
        <div className="text-center mt-12">
          <button
            onClick={() => navigate('/products')}
            className="gradient-primary text-white font-bold py-4 px-12 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
          >
            VIEW ALL PRODUCTS →
          </button>
        </div>
      </div>

      {/* Promotional Banners */}
      <div className="container mx-auto px-6 pb-12">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Fashion Sale Banner */}
          <div className="relative bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-2xl overflow-hidden h-64">
            <div className="absolute inset-0 p-8 flex flex-col justify-center">
              <h3 className="text-4xl font-bold text-gray-900 mb-2">2024</h3>
              <h4 className="text-3xl font-bold text-gray-900 mb-4">FASHION SALE</h4>
              <button
                onClick={() => navigate('/products')}
                className="bg-gray-900 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-800 transition-colors w-fit"
              >
                BUY NOW
              </button>
            </div>
            <div className="absolute right-0 bottom-0 opacity-20">
              <svg className="w-48 h-48" viewBox="0 0 200 200" fill="white">
                <circle cx="100" cy="100" r="80" />
              </svg>
            </div>
          </div>

          {/* Designer Bags Banner */}
          <div className="relative bg-gradient-to-r from-pink-400 to-pink-500 rounded-2xl overflow-hidden h-64">
            <div className="absolute inset-0 p-8 flex flex-col justify-center">
              <h3 className="text-5xl font-bold text-white mb-2">Designer</h3>
              <h4 className="text-3xl font-bold text-white mb-2">BAGS</h4>
              <p className="text-white text-xl font-semibold mb-4">SAVE UPTO 50%</p>
              <button
                onClick={() => navigate('/products')}
                className="bg-white text-pink-500 font-bold py-3 px-6 rounded-lg hover:bg-gray-100 transition-colors w-fit"
              >
                SHOP NOW
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;