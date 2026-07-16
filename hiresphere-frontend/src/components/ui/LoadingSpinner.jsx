import React from 'react';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  // Note: Tailwind has border, border-2, border-4 — NOT border-3.
  // Use border-[3px] for a 3px border width.
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-[3px]',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div 
        className={`${sizeClasses[size]} border-slate-600 border-t-blue-500 rounded-full animate-spin`}
      />
    </div>
  );
};

export default LoadingSpinner;
