import React from 'react';

export default function GlassCard({ children, className = '', hoverGlow = false, onClick }) {
  const hoverClass = hoverGlow 
    ? 'glass-card-hover cursor-pointer' 
    : '';

  return (
    <div 
      className={`glass-card p-6 rounded-2xl ${hoverClass} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
