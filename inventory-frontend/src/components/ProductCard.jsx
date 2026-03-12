import React from 'react';
import { productService } from '../services/productService';
import { cartService } from '../services/cartService';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product, onEdit, onDelete, canModify, onCartUpdate }) => {
  const { user } = useAuth();
  const imageUrl = product.imageUrl ? productService.getImageUrl(product.imageUrl) : null;
  
  const handleAddToCart = async () => {
    try {
      await cartService.addToCart(product.id, 1);
      alert('Product added to cart!');
      if (onCartUpdate) onCartUpdate();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add to cart');
    }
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
        {product.quantity < 20 && (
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
      </div>
      
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white group-hover:text-primary-500 transition-colors">
            {product.name}
          </h3>
          <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full text-xs font-semibold">
            {product.category}
          </span>
        </div>
        
        {/* Description */}
        <p className="text-gray-600 dark:text-dark-muted mb-6 h-20 overflow-hidden line-clamp-3">
          {product.description || 'No description available'}
        </p>
        
        {/* Price and Quantity */}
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
          <button
            onClick={handleAddToCart}
            disabled={product.quantity === 0}
            className={`w-full py-2.5 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 ${
              product.quantity === 0 
                ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed' 
                : 'gradient-primary text-white shadow-lg hover:shadow-xl'
            }`}
          >
            {product.quantity === 0 ? 'Out of Stock' : '🛒 Add to Cart'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;