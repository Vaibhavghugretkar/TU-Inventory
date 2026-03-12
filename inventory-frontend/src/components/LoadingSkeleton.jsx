import React from 'react';

const LoadingSkeleton = () => {
  return (
    <div className="animate-pulse">
      {/* Summary Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 h-32">
            <div className="h-4 bg-gray-200 dark:bg-dark-border rounded w-1/2 mb-4"></div>
            <div className="h-8 bg-gray-200 dark:bg-dark-border rounded w-3/4"></div>
          </div>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white dark:bg-dark-card rounded-2xl shadow-lg p-6 h-96">
            <div className="h-6 bg-gray-200 dark:bg-dark-border rounded w-1/3 mb-4"></div>
            <div className="h-64 bg-gray-200 dark:bg-dark-border rounded"></div>
          </div>
        ))}
      </div>

      {/* Table Skeleton */}
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-dark-border">
          <div className="h-6 bg-gray-200 dark:bg-dark-border rounded w-1/4"></div>
        </div>
        <div className="p-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-gray-200 dark:bg-dark-border rounded mb-4"></div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingSkeleton;