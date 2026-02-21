
import React from 'react';
import { PlantType } from '../types';

interface PlantIconProps {
  type: PlantType;
  className?: string;
}

const PlantIcon: React.FC<PlantIconProps> = ({ type, className = "w-8 h-8" }) => {
  const color = "#10b981"; // Default emerald

  const renderIcon = () => {
    switch (type) {
      case PlantType.FLOWER:
        return (
          <svg viewBox="0 0 100 100" className={className}>
            <path d="M50 95 L50 40" stroke={color} strokeWidth="6" fill="none" strokeLinecap="round" />
            <circle cx="50" cy="35" r="12" fill="#ec4899" />
            <circle cx="50" cy="35" r="4" fill="#fbcfe8" />
            <path d="M50 70 Q30 65 25 75" stroke={color} fill="none" strokeWidth="4" strokeLinecap="round" />
          </svg>
        );
      case PlantType.CACTUS:
        return (
          <svg viewBox="0 0 100 100" className={className}>
            <rect x="42" y="30" width="16" height="60" rx="8" fill={color} />
            <path d="M58 60 Q75 60 75 45" stroke={color} strokeWidth="10" fill="none" strokeLinecap="round" />
            <path d="M42 50 Q25 50 25 35" stroke={color} strokeWidth="10" fill="none" strokeLinecap="round" />
          </svg>
        );
      case PlantType.VINE:
        return (
          <svg viewBox="0 0 100 100" className={className}>
            <path d="M50 90 C30 70, 70 50, 50 20" stroke={color} strokeWidth="6" fill="none" strokeLinecap="round" />
            <circle cx="35" cy="65" r="6" fill={color} />
            <circle cx="65" cy="45" r="6" fill={color} />
          </svg>
        );
      case PlantType.TREE:
        return (
          <svg viewBox="0 0 100 100" className={className}>
            <path d="M50 95 L50 60" stroke="#5d4037" strokeWidth="10" strokeLinecap="round" />
            <circle cx="50" cy="40" r="25" fill={color} />
          </svg>
        );
      case PlantType.MUSHROOM:
        return (
          <svg viewBox="0 0 100 100" className={className}>
            <path d="M50 90 L50 65" stroke="#efebe9" strokeWidth="12" strokeLinecap="round" />
            <path d="M20 65 Q50 30 80 65 Z" fill="#e91e63" />
            <circle cx="50" cy="50" r="3" fill="white" opacity="0.6" />
          </svg>
        );
      case PlantType.BAMBOO:
        return (
          <svg viewBox="0 0 100 100" className={className}>
            <line x1="50" y1="95" x2="50" y2="20" stroke={color} strokeWidth="6" strokeDasharray="18,3" />
            <path d="M50 60 L70 50" stroke={color} strokeWidth="3" strokeLinecap="round" />
            <path d="M50 40 L30 30" stroke={color} strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      default:
        return null;
    }
  };

  return renderIcon();
};

export default PlantIcon;
