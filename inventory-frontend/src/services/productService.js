import api from './api';

export const productService = {
  async getAllProducts() {
    const response = await api.get('/products');
    return response.data;
  },

  async getProductsByCategory(category) {
    const response = await api.get(`/products/category/${category}`);
    return response.data;
  },

  async getLowStockProducts() {
    const response = await api.get('/products/low-stock');
    return response.data;
  },

  async createProduct(productData, imageFile) {
    const formData = new FormData();
    formData.append('product', JSON.stringify(productData));
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    const response = await api.post('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async updateProduct(id, productData, imageFile) {
    const formData = new FormData();
    formData.append('product', JSON.stringify(productData));
    if (imageFile) {
      formData.append('image', imageFile);
    }
    
    const response = await api.put(`/products/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async deleteProduct(id) {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  async getDashboardAnalytics() {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },

  async getCategoryCount() {
    const response = await api.get('/analytics/category-count');
    return response.data;
  },

  async getProductQuantity() {
    const response = await api.get('/analytics/product-quantity');
    return response.data;
  },

  // NEW: Get product by barcode
  async getProductByBarcode(barcode) {
    const response = await api.get(`/products/barcode/${barcode}`);
    return response.data;
  },

  // NEW: Restock product by barcode
  async restockByBarcode(barcode, quantity) {
    const response = await api.post('/products/restock', {
      barcode,
      quantity
    });
    return response.data;
  },

  getImageUrl(filename) {
    if (!filename) return null;
    return `http://localhost:8080/api/files/products/${filename}`;
  }
};