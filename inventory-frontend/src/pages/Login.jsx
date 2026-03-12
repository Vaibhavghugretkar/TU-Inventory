import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation(); 
    setError('');
    setLoading(true);

try {
  const data = await login(formData.email, formData.password);

  if (data?.token) {
    navigate('/dashboard');
  }

} catch (err) {

  let message = "Login failed";

  if (err.response?.data?.error) {
    message = err.response.data.error
      .replace('403 FORBIDDEN "', '')
      .replace('"', '');
  }

  setError(message);

} finally {
  setLoading(false);
}
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-dark-bg dark:via-dark-card dark:to-dark-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex w-16 h-16 rounded-full gradient-primary items-center justify-center mb-4">
            <span className="text-white font-bold text-3xl">I</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            Welcome to Inventory<span className="text-primary-500">Pro</span>
          </h1>
          <p className="text-gray-600 dark:text-dark-muted mt-2">
            Sign in to manage your inventory
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl p-8 border border-gray-100 dark:border-dark-border">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <div onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white transition-all"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-gray-700 dark:text-dark-text font-semibold mb-2">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 dark:border-dark-border bg-white dark:bg-dark-bg rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white transition-all"
                placeholder="Enter your password"
              />
            </div>

           <button
  type="button"
  onClick={handleSubmit}
  disabled={loading}
  className="w-full gradient-primary text-white font-bold py-3 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:transform-none shadow-lg hover:shadow-xl"
>
  {loading ? 'Signing in...' : 'Sign In'}
</button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-600 dark:text-dark-muted">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-500 hover:text-primary-600 font-semibold">
                Create Account
              </Link>
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 text-center text-sm text-gray-600 dark:text-dark-muted">
          <p>✨ Role-based Access • 🔐 Secure Authentication • 📊 Real-time Analytics</p>
        </div>
      </div>
    </div>
  );
};

export default Login;