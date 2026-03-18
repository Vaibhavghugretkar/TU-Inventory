import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/productService';
import BarcodeScanner from '../components/BarcodeScanner';
import RestockModal from '../components/RestockModal';

const Products = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState('ALL');
  const [stockFilter, setStockFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('name');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
const [showRestockModal, setShowRestockModal] = useState(false);
const [scannedProduct, setScannedProduct] = useState(null);
  const [cartUpdateTrigger, setCartUpdateTrigger] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    category: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const categories = ['ELECTRONICS', 'COSMETICS', 'FOOD', 'BEVERAGES'];
  const canModify = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [selectedCategory, searchQuery, priceRange, stockFilter, sortBy, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAllProducts();
      setProducts(data);
    } catch (err) {
      setError('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Category filter
    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
    }

    // Price range filter
    if (priceRange !== 'ALL') {
      switch (priceRange) {
        case 'UNDER_500':
          filtered = filtered.filter(p => parseFloat(p.price) < 500);
          break;
        case '500_1000':
          filtered = filtered.filter(p => parseFloat(p.price) >= 500 && parseFloat(p.price) <= 1000);
          break;
        case '1000_5000':
          filtered = filtered.filter(p => parseFloat(p.price) > 1000 && parseFloat(p.price) <= 5000);
          break;
        case 'ABOVE_5000':
          filtered = filtered.filter(p => parseFloat(p.price) > 5000);
          break;
      }
    }

    // Stock filter
    if (stockFilter !== 'ALL') {
      switch (stockFilter) {
        case 'IN_STOCK':
          filtered = filtered.filter(p => p.quantity >= 20);
          break;
        case 'LOW_STOCK':
          filtered = filtered.filter(p => p.quantity > 0 && p.quantity < 20);
          break;
        case 'OUT_OF_STOCK':
          filtered = filtered.filter(p => p.quantity === 0);
          break;
      }
    }

    // Sort
    switch (sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'price_low':
        filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        break;
      case 'price_high':
        filtered.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'stock':
        filtered.sort((a, b) => b.quantity - a.quantity);
        break;
    }

    setFilteredProducts(filtered);
  };

  const clearFilters = () => {
    setSelectedCategory('ALL');
    setSearchQuery('');
    setPriceRange('ALL');
    setStockFilter('ALL');
    setSortBy('name');
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price,
        quantity: product.quantity,
        category: product.category
      });
      if (product.imageUrl) {
        setImagePreview(productService.getImageUrl(product.imageUrl));
      }
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        quantity: '',
        category: user?.role === 'MANAGER' ? user.categoryAssigned : ''
      });
      setImagePreview(null);
    }
    setImageFile(null);
    setShowModal(true);
    setError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setImageFile(null);
    setImagePreview(null);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData, imageFile);
      } else {
        await productService.createProduct(formData, imageFile);
      }
      fetchProducts();
      handleCloseModal();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.deleteProduct(id);
        fetchProducts();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to delete product');
      }
    }
  };

  const handleCartUpdate = () => {
    setCartUpdateTrigger(prev => prev + 1);
    window.dispatchEvent(new Event('cartUpdated'));
  };

  //BARCODE SCANNING FUNCTIONS
    const handleScanSuccess = async (barcode) => {
    try {
      setShowScanner(false);
      const product = await productService.getProductByBarcode(barcode);
      setScannedProduct(product);
      setShowRestockModal(true);
    } catch (err) {
      alert(err.response?.data?.error || 'Product not found with this barcode');
    }
  };

  const handleRestock = async (barcode, quantity) => {
    try {
      const response = await productService.restockByBarcode(barcode, quantity);
      alert(response.message || 'Product restocked successfully!');
      fetchProducts();
      setShowRestockModal(false);
      setScannedProduct(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to restock product');
      throw err;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-xl text-gray-600 dark:text-dark-text">Loading products...</div>
        </div>
      </div>
    );
  }

 return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Navbar />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Products</h1>
            <p className="text-gray-600 dark:text-dark-muted mt-2">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
            </p>
          </div>
          {canModify && (
            <div className="flex space-x-3">
              <button
                onClick={() => setShowScanner(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
                <span>Scan Barcode</span>
              </button>
              <button
                onClick={() => handleOpenModal()}
                className="gradient-primary text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                + Add Product
              </button>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search products by name, description, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-6 py-4 pl-14 pr-32 border-2 border-gray-300 dark:border-dark-border bg-white dark:bg-dark-card rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white text-lg"
            />
            <svg className="absolute left-5 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6 mb-8 border border-gray-100 dark:border-dark-border">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters
            </h3>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold flex items-center"
              >
                {showFilters ? 'Hide' : 'Show'} Filters
                <svg className={`w-4 h-4 ml-1 transition-transform ${showFilters ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <button
                onClick={clearFilters}
                className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-semibold"
              >
                Clear All
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-dark-border">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                >
                  <option value="ALL">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Price Range Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                  Price Range
                </label>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                >
                  <option value="ALL">All Prices</option>
                  <option value="UNDER_500">Under ₹500</option>
                  <option value="500_1000">₹500 - ₹1,000</option>
                  <option value="1000_5000">₹1,000 - ₹5,000</option>
                  <option value="ABOVE_5000">Above ₹5,000</option>
                </select>
              </div>

              {/* Stock Filter */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                  Availability
                </label>
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                >
                  <option value="ALL">All Stock</option>
                  <option value="IN_STOCK">In Stock (20+)</option>
                  <option value="LOW_STOCK">Low Stock (1-19)</option>
                  <option value="OUT_OF_STOCK">Out of Stock</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-dark-text mb-2">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                >
                  <option value="name">Name (A-Z)</option>
                  <option value="price_low">Price (Low to High)</option>
                  <option value="price_high">Price (High to Low)</option>
                  <option value="newest">Newest First</option>
                  <option value="stock">Stock (High to Low)</option>
                </select>
              </div>
            </div>
          )}

          {/* Active Filters Display */}
          {(selectedCategory !== 'ALL' || priceRange !== 'ALL' || stockFilter !== 'ALL' || searchQuery) && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-dark-border">
              <span className="text-sm font-semibold text-gray-600 dark:text-dark-muted">Active Filters:</span>
              {searchQuery && (
                <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-sm font-semibold flex items-center">
                  Search: "{searchQuery}"
                  <button onClick={() => setSearchQuery('')} className="ml-2">×</button>
                </span>
              )}
              {selectedCategory !== 'ALL' && (
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-sm font-semibold flex items-center">
                  {selectedCategory}
                  <button onClick={() => setSelectedCategory('ALL')} className="ml-2">×</button>
                </span>
              )}
              {priceRange !== 'ALL' && (
                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-semibold flex items-center">
                  {priceRange.replace('_', ' ')}
                  <button onClick={() => setPriceRange('ALL')} className="ml-2">×</button>
                </span>
              )}
              {stockFilter !== 'ALL' && (
                <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-sm font-semibold flex items-center">
                  {stockFilter.replace('_', ' ')}
                  <button onClick={() => setStockFilter('ALL')} className="ml-2">×</button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Category Chips - Quick Filter (Admin Only) */}
        {user?.role === 'ADMIN' && (
          <div className="flex flex-wrap gap-3 mb-8">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                selectedCategory === 'ALL'
                  ? 'gradient-primary text-white shadow-lg'
                  : 'bg-white dark:bg-dark-card text-gray-700 dark:text-dark-text border-2 border-gray-200 dark:border-dark-border hover:border-primary-500'
              }`}
            >
              All ({products.length})
            </button>
            {categories.map(category => {
              const count = products.filter(p => p.category === category).length;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                    selectedCategory === category
                      ? 'gradient-primary text-white shadow-lg'
                      : 'bg-white dark:bg-dark-card text-gray-700 dark:text-dark-text border-2 border-gray-200 dark:border-dark-border hover:border-primary-500'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-dark-card rounded-2xl shadow-lg">
            <svg className="w-24 h-24 mx-auto text-gray-300 dark:text-dark-border mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xl text-gray-600 dark:text-dark-muted mb-2">No products found</p>
            <p className="text-gray-500 dark:text-dark-muted mb-6">Try adjusting your filters or search query</p>
            <button
              onClick={clearFilters}
              className="gradient-primary text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={handleOpenModal}
                onDelete={handleDelete}
                canModify={canModify}
                onCartUpdate={handleCartUpdate}
              />
            ))}
          </div>
        )}
      </div>

            {/* Barcode Scanner Modal */}
      {showScanner && (
        <BarcodeScanner
          onScanSuccess={handleScanSuccess}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Restock Modal */}
      {showRestockModal && scannedProduct && (
        <RestockModal
          product={scannedProduct}
          onRestock={handleRestock}
          onClose={() => {
            setShowRestockModal(false);
            setScannedProduct(null);
          }}
        />
      )}

      {/* Modal - Keep existing modal code */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white dark:bg-dark-card rounded-2xl p-8 max-w-md w-full shadow-2xl border border-gray-100 dark:border-dark-border my-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image Upload Section */}
              <div>
                <label className="block text-gray-700 dark:text-dark-text font-semibold mb-3">
                  Product Image
                </label>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                
                {imagePreview ? (
                  <div className="relative">
                    <div className="w-full h-48 rounded-lg overflow-hidden border-2 border-primary-500 dark:border-primary-400">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex space-x-2 mt-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        Change Photo
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-48 border-2 border-dashed border-gray-300 dark:border-dark-border rounded-lg hover:border-primary-500 dark:hover:border-primary-400 transition-colors flex flex-col items-center justify-center space-y-3 bg-gray-50 dark:bg-dark-bg group"
                  >
                    <svg className="w-16 h-16 text-gray-400 dark:text-dark-muted group-hover:text-primary-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div className="text-center">
                      <p className="text-primary-600 dark:text-primary-400 font-semibold">
                        Click to upload image
                      </p>
                      <p className="text-xs text-gray-500 dark:text-dark-muted mt-1">
                        PNG, JPG, GIF up to 5MB
                      </p>
                    </div>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange} 
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white" 
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">Description</label>
                <textarea 
                  name="description" 
                  value={formData.description} 
                  onChange={handleChange} 
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white" 
                  placeholder="Enter product description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">Price (₹)</label>
                  <input 
                    type="number" 
                    name="price" 
                    value={formData.price} 
                    onChange={handleChange} 
                    required 
                    step="0.01" 
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white" 
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">Quantity</label>
                  <input 
                    type="number" 
                    name="quantity" 
                    value={formData.quantity} 
                    onChange={handleChange} 
                    required 
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white" 
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">Category</label>
                <select 
                  name="category" 
                  value={formData.category} 
                  onChange={handleChange} 
                  required 
                  disabled={user?.role === 'MANAGER'}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white disabled:opacity-50"
                >
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-4 pt-4">
                <button 
                  type="submit" 
                  className="flex-1 gradient-primary text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                >
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
                <button 
                  type="button" 
                  onClick={handleCloseModal} 
                  className="flex-1 bg-gray-300 dark:bg-dark-bg hover:bg-gray-400 dark:hover:bg-dark-border text-gray-800 dark:text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;