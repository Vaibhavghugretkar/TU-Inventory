import React, { useState, useEffect } from 'react';
import Barcode from 'react-barcode';
import { productService } from '../services/productService';
import { cartService } from '../services/cartService';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product, onEdit, onDelete, canModify, onCartUpdate }) => {
  const { user } = useAuth();
  const [cartQuantity, setCartQuantity] = useState(0);
  const [isInCart, setIsInCart] = useState(false);
  const [cartItemId, setCartItemId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showBarcode, setShowBarcode] = useState(false);
  const imageUrl = product.imageUrl ? productService.getImageUrl(product.imageUrl) : null;
  
  // Check if product is in cart on component mount
  useEffect(() => {
    if (user?.role === 'CUSTOMER') {
      checkCartStatus();
    }
  }, [product.id, user]);

  const checkCartStatus = async () => {
    try {
      const cartItems = await cartService.getCartItems();
      const cartItem = cartItems.find(item => item.product.id === product.id);
      
      if (cartItem) {
        setIsInCart(true);
        setCartQuantity(cartItem.quantity);
        setCartItemId(cartItem.id);
      } else {
        setIsInCart(false);
        setCartQuantity(0);
        setCartItemId(null);
      }
    } catch (err) {
      console.error('Failed to check cart status', err);
    }
  };

  const handleAddToCart = async () => {
    if (loading) return;
    
    try {
      setLoading(true);
      await cartService.addToCart(product.id, 1);
      await checkCartStatus();
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add to cart');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (newQuantity) => {
    if (loading) return;
    
    if (newQuantity <= 0) {
      try {
        setLoading(true);
        if (cartItemId) {
          await cartService.removeFromCart(cartItemId);
          setCartQuantity(0);
          setIsInCart(false);
          setCartItemId(null);
          if (onCartUpdate) onCartUpdate();
        }
      } catch (err) {
        alert('Failed to remove from cart');
      } finally {
        setLoading(false);
      }
    } else {
      try {
        setLoading(true);
        if (cartItemId) {
          await cartService.updateCartItem(cartItemId, newQuantity);
          setCartQuantity(newQuantity);
          if (onCartUpdate) onCartUpdate();
        }
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to update quantity');
      } finally {
        setLoading(false);
      }
    }
  };

  const downloadBarcode = () => {
    const svg = document.getElementById(`barcode-${product.id}`);
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      
      const downloadLink = document.createElement('a');
      downloadLink.download = `barcode-${product.barcode}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-dark-border group">
      {/* Category Badge */}
      <div className="relative h-2 gradient-primary"></div>
      
      {/* Product Image */}
      <div className="relative h-48 bg-gray-100 dark:bg-dark-bg overflow-hidden">
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="w-20 h-20 text-gray-300 dark:text-dark-border" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {/* Low Stock Badge */}
        {product.quantity < 20 && product.quantity > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
            ⚠️ Low Stock
          </div>
        )}

        {/* Out of Stock Overlay */}
        {product.quantity === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold text-lg">
              OUT OF STOCK
            </span>
          </div>
        )}
        
        {/* Barcode Button - Only for Admin/Manager */}
        {canModify && product.barcode && (
          <button
            onClick={() => setShowBarcode(!showBarcode)}
            className="absolute top-2 left-2 bg-white dark:bg-dark-card p-2 rounded-lg shadow-lg hover:shadow-xl transition-all"
            title="View Barcode"
          >
            <svg className="w-5 h-5 text-gray-700 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
          </button>
        )}
      </div>
      
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white group-hover:text-primary-500 transition-colors line-clamp-1">
            {product.name}
          </h3>
          <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full text-xs font-semibold whitespace-nowrap ml-2">
            {product.category}
          </span>
        </div>
        
        {/* Barcode Display - Only for Admin/Manager */}
        {canModify && showBarcode && product.barcode && (
          <div className="mb-4 p-3 bg-gray-50 dark:bg-dark-bg rounded-lg border border-gray-200 dark:border-dark-border">
            <div className="flex justify-center mb-2">
              <Barcode 
                value={product.barcode} 
                width={1.5}
                height={40}
                fontSize={10}
                background="transparent"
                id={`barcode-${product.id}`}
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-xs text-gray-600 dark:text-dark-muted font-mono">
                {product.barcode}
              </p>
              <button
                onClick={downloadBarcode}
                className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-semibold"
              >
                Download
              </button>
            </div>
          </div>
        )}
        
        {/* Description */}
        <p className="text-gray-600 dark:text-dark-muted mb-6 h-20 overflow-hidden line-clamp-3">
          {product.description || 'No description available'}
        </p>
        
        {/* Price and Quantity */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 dark:bg-dark-bg rounded-lg p-3">
            <p className="text-xs text-gray-500 dark:text-dark-muted mb-1">Price</p>
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
              ₹{parseFloat(product.price).toFixed(2)}
            </p>
          </div>
          <div className={`rounded-lg p-3 ${product.quantity < 20 ? 'bg-red-50 dark:bg-red-900/20' : 'bg-gray-50 dark:bg-dark-bg'}`}>
            <p className="text-xs text-gray-500 dark:text-dark-muted mb-1">Stock</p>
            <p className={`text-lg font-bold ${product.quantity < 20 ? 'text-red-600 dark:text-red-400' : 'text-gray-800 dark:text-white'}`}>
              {product.quantity}
            </p>
          </div>
        </div>
        
        {/* Action Buttons */}
        {canModify ? (
          <div className="flex space-x-3">
            <button
              onClick={() => onEdit(product)}
              className="flex-1 bg-primary-500 hover:bg-primary-600 text-white py-2.5 rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(product.id)}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
            >
              Delete
            </button>
          </div>
        ) : user?.role === 'CUSTOMER' && (
          <div>
            {!isInCart ? (
              <button
                onClick={handleAddToCart}
                disabled={product.quantity === 0 || loading}
                className={`w-full py-2.5 rounded-lg font-medium transition-all duration-200 ${
                  product.quantity === 0 
                    ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed' 
                    : loading
                    ? 'bg-primary-400 text-white cursor-wait'
                    : 'gradient-primary text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Adding...
                  </span>
                ) : product.quantity === 0 ? (
                  'Out of Stock'
                ) : (
                  '🛒 Add to Cart'
                )}
              </button>
            ) : (
              <div className="flex items-center justify-between bg-primary-50 dark:bg-primary-900/20 rounded-lg p-2 border-2 border-primary-200 dark:border-primary-700">
                <button
                  onClick={() => handleUpdateQuantity(cartQuantity - 1)}
                  disabled={loading}
                  className="w-10 h-10 rounded-lg bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {cartQuantity === 1 ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                    </svg>
                  )}
                </button>
                <div className="text-center">
                  <span className="text-xl font-bold text-primary-600 dark:text-primary-400 block">
                    {cartQuantity}
                  </span>
                  <span className="text-xs text-gray-600 dark:text-gray-400">in cart</span>
                </div>
                <button
                  onClick={() => handleUpdateQuantity(cartQuantity + 1)}
                  disabled={cartQuantity >= product.quantity || loading}
                  className="w-10 h-10 rounded-lg bg-primary-500 hover:bg-primary-600 text-white flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;