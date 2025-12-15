
import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white rounded-2xl shadow-card hover:shadow-card-hover border border-slate-100 transition-all duration-300 ${className}`}>
      {children}
    </div>
  );
};
