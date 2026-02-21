
import React from 'react';
import { StudentStats } from '../types';

interface StatsPanelProps {
  stats: StudentStats;
  setStats: (s: StudentStats) => void;
  onAnalyze: () => void;
  loading: boolean;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ stats, setStats, onAnalyze, loading }) => {
  const handleChange = (field: keyof StudentStats, value: number) => {
    setStats({ ...stats, [field]: value });
  };

  return (
    <div className="bg-[#111] border border-white/5 rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
        Daily Vitals
      </h3>
      
      <div className="space-y-6">
        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm text-slate-400">Study Hours</label>
            <span className="text-sm font-bold text-emerald-400">{stats.studyHours}h</span>
          </div>
          <input 
            type="range" min="0" max="15" step="0.5" 
            value={stats.studyHours} 
            onChange={(e) => handleChange('studyHours', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm text-slate-400">Sleep Quality</label>
            <span className="text-sm font-bold text-blue-400">{stats.sleepHours}h</span>
          </div>
          <input 
            type="range" min="0" max="12" step="0.5" 
            value={stats.sleepHours} 
            onChange={(e) => handleChange('sleepHours', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        <div>
          <div className="flex justify-between mb-2">
            <label className="text-sm text-slate-400">Mood Score</label>
            <span className="text-sm font-bold text-pink-400">{stats.moodScore}/10</span>
          </div>
          <input 
            type="range" min="1" max="10" 
            value={stats.moodScore} 
            onChange={(e) => handleChange('moodScore', parseInt(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-pink-500"
          />
        </div>

        <button 
          onClick={onAnalyze}
          disabled={loading}
          className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50"
        >
          {loading ? 'Consulting AI...' : 'Sync MindGarden'}
        </button>
      </div>
    </div>
  );
};

export default StatsPanel;
