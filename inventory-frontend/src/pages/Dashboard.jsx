import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/productService';
import Navbar from '../components/Navbar';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { orderService } from '../services/orderService';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ['#00d09c', '#00b386', '#009670', '#007a5a', '#FFB020', '#FF6B6B'];

  useEffect(() => {
    fetchAnalytics();
    fetchLowStockProducts();
  }, []);

const fetchAnalytics = async () => {
  try {
    const [dashboardData, salesData] = await Promise.all([
      productService.getDashboardAnalytics(),
      user?.role === 'ADMIN' || user?.role === 'MANAGER' 
        ? orderService.getSalesAnalytics() 
        : Promise.resolve({})
    ]);
    
    setAnalytics({
      ...dashboardData,
      ...salesData
    });
  } catch (err) {
    console.error('Failed to fetch analytics', err);
  } finally {
    setLoading(false);
  }
};

const fetchLowStockProducts = async () => {
  try {
    const data = await productService.getLowStockProducts();
    // Filter is now done on backend, but we can add extra safety check
    if (user?.role === 'MANAGER') {
      // Double check - only show products from manager's category
      const filteredData = data.filter(p => p.category === user.categoryAssigned);
      setLowStockProducts(filteredData);
    } else {
      setLowStockProducts(data);
    }
  } catch (err) {
    console.error('Failed to fetch low stock products', err);
  }
};

 if (loading) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Navbar />
      <div className="container mx-auto px-6 py-8">
        <LoadingSkeleton/>
      </div>
    </div>
  );
}

  // Prepare chart data
  const categoryData = analytics?.categoryDistribution 
    ? Object.entries(analytics.categoryDistribution).map(([name, value]) => ({ name, value }))
    : [];

  const stockStatusData = analytics?.stockStatus
    ? Object.entries(analytics.stockStatus).map(([name, value]) => ({ name, value }))
    : [];

  const categoryValueData = analytics?.categoryValue
    ? Object.entries(analytics.categoryValue).map(([name, value]) => ({ 
        name, 
        value: parseFloat(value).toFixed(2) 
      }))
    : [];

 const priceRangeData = analytics?.priceRanges
  ? Object.entries(analytics.priceRanges)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => {
        const getMin = (range) => {
          if (range.includes('+')) return 999999;
          return parseInt(range.replace('₹','').split('-')[0]);
        };
        return getMin(a.name) - getMin(b.name);
      })
  : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Navbar />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Dashboard Analytics
          </h1>
          <p className="text-gray-600 dark:text-dark-muted mt-2">
            {user?.role === 'ADMIN' 
              ? 'Complete inventory overview and analytics'
              : user?.role === 'MANAGER'
              ? `Analytics for ${user.categoryAssigned} category`
              : 'Inventory overview'
            }
          </p>
        </div>

        {/* Summary Cards */}
{/* Summary Cards */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
  <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl shadow-lg p-6">
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-sm font-semibold opacity-90">Total Products</h3>
      <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    </div>
    <p className="text-4xl font-bold">{analytics?.totalProducts || 0}</p>
    <p className="text-xs opacity-75 mt-1">Items in inventory</p>
  </div>

  <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl shadow-lg p-6">
    <div className="flex items-center justify-between mb-2">
      <h3 className="text-sm font-semibold opacity-90">Inventory Value</h3>
      <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
   <p className="text-4xl font-bold">₹{parseFloat(analytics?.totalInventoryValue || 0).toFixed(2)}</p>

    <p className="text-xs opacity-75 mt-1">Total stock value</p>
  </div>

  {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
    <>
      <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold opacity-90">Total Orders</h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <p className="text-4xl font-bold">{analytics?.totalOrders || 0}</p>
        <p className="text-xs opacity-75 mt-1">Completed orders</p>
      </div>

      <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold opacity-90">
            {user?.role === 'ADMIN' ? 'Total Revenue' : 'Category Sales'}
          </h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-4xl font-bold">
  {user?.role === 'ADMIN' 
    ? `₹${parseFloat(analytics?.totalRevenue || 0).toFixed(2)}`
    : `${analytics?.totalSold || 0} sold`
  }
</p>
        <p className="text-xs opacity-75 mt-1">
          {user?.role === 'ADMIN' ? 'From all sales' : `In ${user?.categoryAssigned}`}
        </p>
      </div>
    </>
  )}

  {user?.role === 'CUSTOMER' && (
    <>
      <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold opacity-90">Total Quantity</h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
          </svg>
        </div>
        <p className="text-4xl font-bold">{analytics?.totalQuantity || 0}</p>
        <p className="text-xs opacity-75 mt-1">Units available</p>
      </div>

      <div className={`bg-gradient-to-br ${analytics?.lowStockCount > 0 ? 'from-red-500 to-red-600' : 'from-gray-500 to-gray-600'} text-white rounded-2xl shadow-lg p-6`}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold opacity-90">Low Stock Alert</h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className="text-4xl font-bold">{analytics?.lowStockCount || 0}</p>
        <p className="text-xs opacity-75 mt-1">Products below 20 units</p>
      </div>
    </>
  )}
</div>

{/* Low Stock Alert - Category-Specific */}
{lowStockProducts.length > 0 && (user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
  <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-500 dark:border-red-700 rounded-2xl shadow-lg p-6 mb-8">
    <div className="flex items-center mb-4">
      <div className="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center mr-4">
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <div>
        <h2 className="text-2xl font-bold text-red-700 dark:text-red-400">
          ⚠️ Low Stock Alert!
        </h2>
        <p className="text-red-600 dark:text-red-300 mt-1">
          {user?.role === 'ADMIN' 
            ? `${lowStockProducts.length} product(s) across all categories running low on stock`
            : `${lowStockProducts.length} product(s) in ${user?.categoryAssigned} category running low on stock`
          }
        </p>
      </div>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
      {lowStockProducts.map(product => (
        <div key={product.id} className="bg-white dark:bg-dark-card p-4 rounded-lg border border-red-200 dark:border-red-800 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3 flex-1">
              {product.imageUrl ? (
                <img 
                  src={productService.getImageUrl(product.imageUrl)} 
                  alt={product.name}
                  className="w-16 h-16 rounded-lg object-cover border-2 border-red-300"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-dark-bg flex items-center justify-center border-2 border-red-300">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
              <div className="flex-1">
                <p className="font-bold text-gray-800 dark:text-white line-clamp-2">{product.name}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded text-xs font-semibold">
                    {product.category}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-dark-muted">
                    ${parseFloat(product.price).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center justify-between bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
            <div>
              <p className="text-xs text-red-600 dark:text-red-400 font-semibold uppercase">Current Stock</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{product.quantity}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 dark:text-dark-muted">Threshold</p>
              <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">20</p>
            </div>
          </div>
          
          {product.quantity < 10 && (
            <div className="mt-2 flex items-center text-xs text-red-700 dark:text-red-400 font-semibold">
              <svg className="w-4 h-4 mr-1 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              CRITICAL - Restock Immediately
            </div>
          )}
        </div>
      ))}
    </div>
    
    <div className="mt-6 flex items-center justify-between bg-white dark:bg-dark-card p-4 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-800 dark:text-white">Email Notifications Sent</p>
          <p className="text-xs text-gray-600 dark:text-dark-muted">
            {user?.role === 'ADMIN' 
              ? 'You and category managers have been notified'
              : 'You and all admins have been notified'
            }
          </p>
        </div>
      </div>
      <button
        onClick={() => navigate('/products')}
        className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
      >
        Manage Stock
      </button>
    </div>
  </div>
)}

{/* Quick Actions */}
<div className="grid md:grid-cols-3 gap-6 mb-8">


  {user?.role === 'ADMIN' && (
    <>
      <button
        onClick={() => navigate('/analytics')}
        className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border hover:shadow-xl transition-all group"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <svg className="w-6 h-6 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Advanced Analytics</h3>
        <p className="text-sm text-gray-600 dark:text-dark-muted">Detailed charts and insights</p>
      </button>

      <button
        onClick={() => navigate('/users')}
        className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border hover:shadow-xl transition-all group"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <svg className="w-6 h-6 text-gray-400 group-hover:text-purple-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">User Management</h3>
        <p className="text-sm text-gray-600 dark:text-dark-muted">Approve managers and manage users</p>
      </button>
    </>
  )}

  {user?.role === 'MANAGER' && (
    <button
      onClick={() => navigate('/products')}
      className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border hover:shadow-xl transition-all group"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center group-hover:scale-110 transition-transform">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <svg className="w-6 h-6 text-gray-400 group-hover:text-green-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
      <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Add New Product</h3>
      <p className="text-sm text-gray-600 dark:text-dark-muted">Add products to {user.categoryAssigned}</p>
    </button>
  )}
</div>


        {/* Charts Grid */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Category Distribution Pie Chart */}
          {categoryData.length > 0 && (
            <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
                {user?.role === 'ADMIN' ? 'Category Distribution' : 'Product Distribution'}
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              
              <div className="mt-4 space-y-2">
                {categoryData.map((item, index) => (
                  <div key={item.name} className="flex justify-between items-center bg-gray-50 dark:bg-dark-bg p-3 rounded-lg">
                    <div className="flex items-center">
                      <div 
                        className="w-4 h-4 rounded mr-3"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-semibold text-gray-800 dark:text-white">{item.name}</span>
                    </div>
                    <span className="text-gray-600 dark:text-dark-muted">{item.value} products</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stock Status Distribution */}
          {stockStatusData.length > 0 && (
            <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Stock Status</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stockStatusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#00d09c" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category Value (Admin Only) */}
          {user?.role === 'ADMIN' && categoryValueData.length > 0 && (
            <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Value by Category</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryValueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value}`} />
                  <Legend />
                  <Bar dataKey="value" fill="#0088FE" name="Value (₹)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Price Range Distribution */}
          {priceRangeData.length > 0 && (
            <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Price Range Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priceRangeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value}`} />

                  <Legend />
                  <Bar dataKey="value" fill="#FF8042" name="Products" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Sales Analytics - Admin & Manager Only */}
{(user?.role === 'ADMIN' || user?.role === 'MANAGER') && analytics?.topSellingProducts && (
  <div className="grid lg:grid-cols-2 gap-8 mb-8">
    {/* Top Selling Products */}
    <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border">
      <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
        🏆 Top Selling Products
      </h2>
      <div className="space-y-3">
        {analytics.topSellingProducts.slice(0, 5).map((product, index) => (
          <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-dark-bg p-4 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                index === 0 ? 'bg-yellow-500' :
                index === 1 ? 'bg-gray-400' :
                index === 2 ? 'bg-orange-600' :
                'bg-primary-500'
              }`}>
                {index + 1}
              </div>
              <div>
                <p className="font-semibold text-gray-800 dark:text-white">
                  {product.productName}
                </p>
                <p className="text-xs text-gray-600 dark:text-dark-muted">
                  {product.totalSold} units sold
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="w-16 bg-gray-200 dark:bg-dark-border rounded-full h-2">
                <div 
                  className="bg-primary-500 h-2 rounded-full"
                  style={{ width: `${Math.min((product.totalSold / analytics.topSellingProducts[0].totalSold) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Sales by Category */}
    {user?.role === 'ADMIN' && analytics?.salesByCategory && (
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-dark-border">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          📊 Sales by Category
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analytics.salesByCategory.map(item => ({
            category: item.category,
            totalSold: item.totalSold
          }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="totalSold" fill="#00d09c" name="Units Sold" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )}
  </div>
)}
        {/* Top Products Table */}
        {analytics?.topProducts && analytics.topProducts.length > 0 && (
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-dark-border">
            <div className="p-6 border-b border-gray-200 dark:border-dark-border">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">Top 5 Products by Value</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-dark-bg">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Product</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Category</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Price</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Quantity</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Total Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-dark-border">
                  {analytics.topProducts.map((product, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
                      <td className="px-6 py-4 font-semibold text-gray-800 dark:text-white">{product.name}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-xs font-semibold">
                          {product.category}
                        </span>
                      </td>
<td className="px-6 py-4 text-gray-600 dark:text-dark-muted">₹{parseFloat(product.price).toFixed(2)}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-dark-muted">{product.quantity}</td>
<td className="px-6 py-4 font-bold text-green-600 dark:text-green-400">₹{parseFloat(product.value).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;