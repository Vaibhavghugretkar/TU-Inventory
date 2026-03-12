import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { userService } from '../services/userService';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [pendingManagers, setPendingManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [allUsers, pending] = await Promise.all([
        userService.getAllUsers(),
        userService.getPendingManagers()
      ]);
      setUsers(allUsers);
      setPendingManagers(pending);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    if (window.confirm('Are you sure you want to approve this manager?')) {
      try {
        await userService.approveManager(userId);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to approve manager');
      }
    }
  };

  const handleDisapprove = async (userId) => {
  if (window.confirm('Are you sure you want to suspend this manager\'s access?')) {
    try {
      await userService.disapproveManager(userId);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to suspend manager');
    }
  }
};

  const handleReject = async (userId) => {
    if (window.confirm('Are you sure you want to reject this manager? This will delete their account.')) {
      try {
        await userService.rejectManager(userId);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to reject manager');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-xl text-gray-600 dark:text-dark-text">Loading users...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-bg">
      <Navbar />
      
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">User Management</h1>
          <p className="text-gray-600 dark:text-dark-muted mt-2">Manage users and approve manager requests</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'pending'
                ? 'gradient-primary text-white shadow-lg'
                : 'bg-white dark:bg-dark-card text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-border'
            }`}
          >
            Pending Approvals
            {pendingManagers.length > 0 && (
              <span className="ml-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs">
                {pendingManagers.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'all'
                ? 'gradient-primary text-white shadow-lg'
                : 'bg-white dark:bg-dark-card text-gray-700 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-dark-border'
            }`}
          >
            All Users ({users.length})
          </button>
        </div>

        {/* Pending Approvals Tab */}
        {activeTab === 'pending' && (
          <div className="space-y-4">
            {pendingManagers.length === 0 ? (
              <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-12 text-center">
                <svg className="w-20 h-20 mx-auto text-gray-300 dark:text-dark-border mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xl text-gray-600 dark:text-dark-muted">No pending manager approvals</p>
              </div>
            ) : (
              pendingManagers.map(user => (
                <div key={user.id} className="bg-white dark:bg-dark-card rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center">
                        <span className="text-white font-bold text-xl">{user.name.charAt(0)}</span>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">{user.name}</h3>
                        <p className="text-gray-600 dark:text-dark-muted">{user.email}</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-xs font-semibold">
                            {user.role}
                          </span>
                          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs font-semibold">
                            {user.categoryAssigned}
                          </span>
                          <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-xs font-semibold">
                            Pending Approval
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleApprove(user.id)}
                        className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg transition-all transform hover:scale-105"
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => handleReject(user.id)}
                        className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg transition-all transform hover:scale-105"
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* All Users Tab */}
{/* All Users Tab */}
{activeTab === 'all' && (
  <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-dark-bg">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">User</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Email</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Role</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Category</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Status</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700 dark:text-dark-text">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-dark-border">
          {users.map(user => (
            <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
              <td className="px-6 py-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                    <span className="text-white font-bold">{user.name.charAt(0)}</span>
                  </div>
                  <span className="font-semibold text-gray-800 dark:text-white">{user.name}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-gray-600 dark:text-dark-muted">{user.email}</td>
              <td className="px-6 py-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  user.role === 'ADMIN' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' :
                  user.role === 'MANAGER' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                  'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400'
                }`}>
                  {user.role}
                </span>
              </td>
              <td className="px-6 py-4">
                {user.categoryAssigned ? (
                  <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-xs font-semibold">
                    {user.categoryAssigned}
                  </span>
                ) : (
                  <span className="text-gray-400 dark:text-dark-muted">-</span>
                )}
              </td>
              <td className="px-6 py-4">
                {user.isApproved ? (
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-semibold">
                    ✓ Active
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-xs font-semibold">
                    ⏳ Pending
                  </span>
                )}
              </td>
              <td className="px-6 py-4">
                {user.role === 'MANAGER' && (
                  <div className="flex space-x-2">
                    {user.isApproved ? (
                      <button
                        onClick={() => handleDisapprove(user.id)}
                        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors"
                        title="Suspend Access"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApprove(user.id)}
                        className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold rounded-lg transition-colors"
                        title="Activate Access"
                      >
                        Activate
                      </button>
                    )}
                  </div>
                )}
              </td>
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

export default UserManagement;