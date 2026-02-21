
import React from 'react';
import { PlantHealth, PlantType } from '../types';

interface PlantProps {
  subject: string;
  health: PlantHealth;
  growthLevel: number;
  plantType: PlantType;
}

const Plant: React.FC<PlantProps> = ({ subject, health, growthLevel, plantType }) => {
  const isWilting = health === PlantHealth.WILTING;
  
  const getPlantColor = () => {
    switch (health) {
      case PlantHealth.BLOOMING: return '#10b981'; 
      case PlantHealth.HEALTHY: return '#059669'; 
      case PlantHealth.WILTING: return '#d97706'; 
      case PlantHealth.DORMANT: return '#475569'; 
      default: return '#10b981';
    }
  };

  const color = getPlantColor();
  const height = 40 + (growthLevel / 2);
  const wiltX = isWilting ? 20 : 0;

  return (
    <div className="flex flex-col items-center group cursor-pointer transition-transform duration-500 hover:scale-110">
      <div className="relative h-56 w-32 flex items-end justify-center">
        {/* Glow for low health */}
        {isWilting && (
          <div className="absolute inset-x-0 bottom-12 h-32 bg-red-500/10 blur-3xl animate-pulse rounded-full"></div>
        )}
        
        {/* Pot */}
        <svg viewBox="0 0 100 100" className="absolute bottom-0 w-24 h-14 z-0 drop-shadow-2xl">
          <path d="M25 20 L75 20 L68 90 L32 90 Z" fill="#111" stroke="#222" strokeWidth="1" />
          <rect x="20" y="10" width="60" height="12" rx="4" fill="#1a1a1a" />
          <path d="M35 90 L65 90" stroke="#000" strokeWidth="4" strokeLinecap="round" opacity="0.3" />
        </svg>

        {/* Stem & Leaves */}
        <svg viewBox="0 0 100 150" className="w-full h-full mb-10 overflow-visible z-10 transition-all duration-1000">
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          {plantType === PlantType.FLOWER && (
            <>
              <path 
                d={`M50 150 Q${50 + (wiltX/2)} 100 50 ${150 - height}`} 
                stroke={color} 
                strokeWidth="5" 
                fill="none"
                strokeLinecap="round"
                className="transition-all duration-1000 ease-in-out"
              />
              {growthLevel > 30 && (
                <path d={`M50 120 Q${30-wiltX} 110 20 125`} stroke={color} fill="none" strokeWidth="4" strokeLinecap="round" />
              )}
              {growthLevel > 60 && (
                <path d={`M50 90 Q${70+wiltX} 80 80 95`} stroke={color} fill="none" strokeWidth="4" strokeLinecap="round" />
              )}
              {health === PlantHealth.BLOOMING && (
                <g filter="url(#glow)">
                  <circle cx="50" cy={150 - height} r="10" fill="#ec4899" className="animate-pulse" />
                  <circle cx="50" cy={150 - height} r="4" fill="#fbcfe8" />
                </g>
              )}
            </>
          )}

          {plantType === PlantType.CACTUS && (
            <>
              <path 
                d={`M50 150 L50 ${150 - height}`} 
                stroke={color} 
                strokeWidth="16" 
                strokeLinecap="round"
                className="transition-all duration-1000 ease-in-out"
              />
              {growthLevel > 40 && (
                <path d={`M50 120 Q${75+wiltX} 120 75 100`} stroke={color} strokeWidth="10" fill="none" strokeLinecap="round" />
              )}
              {growthLevel > 70 && (
                <path d={`M50 100 Q${25-wiltX} 100 25 80`} stroke={color} strokeWidth="10" fill="none" strokeLinecap="round" />
              )}
              {[130, 110, 90, 70].map(y => (
                <g key={y} opacity={growthLevel > (150-y) ? 1 : 0}>
                  <line x1="42" y1={y} x2="36" y2={y-2} stroke="white" strokeWidth="0.5" opacity="0.4" />
                  <line x1="58" y1={y-10} x2="64" y2={y-12} stroke="white" strokeWidth="0.5" opacity="0.4" />
                </g>
              ))}
            </>
          )}

          {plantType === PlantType.VINE && (
            <>
              <path 
                d={`M50 150 C${30 + wiltX} 130, ${70 - wiltX} 110, 50 ${150 - height}`} 
                stroke={color} 
                strokeWidth="4" 
                fill="none"
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
              <path 
                d={`M50 150 C${70 + wiltX} 130, ${30 - wiltX} 110, 50 ${150 - height - 15}`} 
                stroke={color} 
                strokeWidth="3" 
                fill="none"
                opacity="0.4"
                strokeLinecap="round"
              />
              {growthLevel > 40 && <circle cx="40" cy={150-height+10} r="4" fill={color} opacity="0.8" />}
              {growthLevel > 70 && <circle cx="65" cy={150-height+25} r="4" fill={color} opacity="0.6" />}
            </>
          )}

          {plantType === PlantType.TREE && (
            <>
              <path 
                d={`M50 150 L${50 + (wiltX/4)} ${150 - height}`} 
                stroke="#5d4037" 
                strokeWidth="8" 
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
              {growthLevel > 30 && (
                <g filter="url(#glow)">
                   <circle cx={50 + (wiltX/2)} cy={150 - height} r={growthLevel/4} fill={color} className="transition-all duration-1000" />
                   {growthLevel > 60 && <circle cx={35 + (wiltX/2)} cy={140 - height} r={growthLevel/6} fill={color} opacity="0.8" />}
                   {growthLevel > 80 && <circle cx={65 + (wiltX/2)} cy={145 - height} r={growthLevel/6} fill={color} opacity="0.8" />}
                </g>
              )}
            </>
          )}

          {plantType === PlantType.MUSHROOM && (
            <>
              <path 
                d={`M50 150 L${50 + (wiltX/3)} ${150 - (height/2)}`} 
                stroke="#efebe9" 
                strokeWidth="12" 
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
              <path 
                d={`M${20 + (wiltX/2)} ${150 - (height/2)} Q50 ${150 - height} ${80 + (wiltX/2)} ${150 - (height/2)} Z`} 
                fill={isWilting ? '#795548' : '#e91e63'} 
                className="transition-all duration-1000"
              />
              {growthLevel > 50 && (
                <>
                  <circle cx={50 + (wiltX/2)} cy={150 - (height*0.75)} r="3" fill="white" opacity="0.6" />
                  <circle cx={35 + (wiltX/2)} cy={150 - (height*0.55)} r="2" fill="white" opacity="0.6" />
                  <circle cx={65 + (wiltX/2)} cy={150 - (height*0.55)} r="2" fill="white" opacity="0.6" />
                </>
              )}
            </>
          )}

          {plantType === PlantType.BAMBOO && (
            <>
              <g className="transition-all duration-1000">
                <line x1="50" y1="150" x2={50 + (wiltX/5)} y2={150 - height} stroke={color} strokeWidth="4" strokeDasharray="15,2" />
                {growthLevel > 40 && (
                  <path d={`M${50+(wiltX/5)} ${150-height+20} L${65+(wiltX/5)} ${150-height+10}`} stroke={color} strokeWidth="2" strokeLinecap="round" />
                )}
                {growthLevel > 70 && (
                   <path d={`M${50+(wiltX/5)} ${150-height+40} L${35+(wiltX/5)} ${150-height+30}`} stroke={color} strokeWidth="2" strokeLinecap="round" />
                )}
              </g>
            </>
          )}
        </svg>
      </div>
      
      <div className="mt-4 flex flex-col items-center gap-1">
        <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] transition-colors group-hover:text-emerald-500">{subject}</span>
        {isWilting && <span className="text-[7px] font-bold text-red-500 animate-pulse uppercase">Cần chú ý</span>}
      </div>
    </div>
  );
};

export default Plant;
