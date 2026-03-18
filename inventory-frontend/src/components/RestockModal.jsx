import React, { useState } from 'react';
import Barcode from 'react-barcode';

const RestockModal = ({ product, onRestock, onClose }) => {
  const [quantity, setQuantity] = useState(10);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (quantity <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    setLoading(true);
    try {
      await onRestock(product.barcode, quantity);
      onClose();
    } catch (error) {
      console.error('Restock failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-dark-card rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-100 dark:border-dark-border">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            Restock Product
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-dark-bg rounded-lg transition-colors"
          >
            <svg className="w-6 h-6 text-gray-600 dark:text-dark-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Product Info */}
        <div className="mb-6 p-4 bg-gray-50 dark:bg-dark-bg rounded-lg">
          <h3 className="font-bold text-gray-800 dark:text-white mb-2">{product.name}</h3>
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm text-gray-600 dark:text-dark-muted">Current Stock:</span>
            <span className={`font-bold ${product.quantity < 20 ? 'text-red-600' : 'text-green-600'}`}>
              {product.quantity} units
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600 dark:text-dark-muted">Category:</span>
            <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded text-xs font-semibold">
              {product.category}
            </span>
          </div>
        </div>

        {/* Barcode Display */}
        <div className="mb-6 p-4 bg-gray-50 dark:bg-dark-bg rounded-lg border border-gray-200 dark:border-dark-border">
          <div className="flex justify-center mb-2">
            <Barcode 
              value={product.barcode} 
              width={1.5}
              height={50}
              fontSize={12}
              background="transparent"
            />
          </div>
          <p className="text-center text-xs text-gray-600 dark:text-dark-muted font-mono">
            {product.barcode}
          </p>
        </div>

        {/* Restock Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">
              Quantity to Add
            </label>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-dark-bg hover:bg-gray-300 dark:hover:bg-dark-border flex items-center justify-center transition-colors"
              >
                <svg className="w-5 h-5 text-gray-700 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                className="flex-1 px-4 py-3 border-2 border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white text-center text-2xl font-bold"
              />
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-dark-bg hover:bg-gray-300 dark:hover:bg-dark-border flex items-center justify-center transition-colors"
              >
                <svg className="w-5 h-5 text-gray-700 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>

          {/* New Stock Preview */}
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-sm text-green-700 dark:text-green-400 font-semibold">
                New Stock Level:
              </span>
              <span className="text-2xl font-bold text-green-700 dark:text-green-400">
                {product.quantity + quantity} units
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 dark:bg-dark-bg hover:bg-gray-400 dark:hover:bg-dark-border text-gray-800 dark:text-white font-semibold py-3 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 gradient-primary text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Restocking...' : `Restock +${quantity}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RestockModal;