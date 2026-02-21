
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { ScoreRecord } from '../types';

interface ScoreHistoryChartProps {
  scores: ScoreRecord[];
  subject: string;
}

const ScoreHistoryChart: React.FC<ScoreHistoryChartProps> = ({ scores, subject }) => {
  if (scores.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center border border-dashed border-white/10 rounded-2xl">
        <p className="text-slate-500 text-xs italic">Chưa có dữ liệu điểm số cho {subject}</p>
      </div>
    );
  }

  const avg = scores.reduce((a, b) => a + b.value, 0) / scores.length;
  
  // Prepare data for Recharts
  const data = scores.map((s, idx) => ({
    name: s.date || `Lần ${idx + 1}`,
    score: s.value,
  }));

  return (
    <div className="h-[250px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#475569" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            tick={{ fontWeight: 600 }}
          />
          <YAxis 
            stroke="#475569" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            domain={[0, 10]}
            ticks={[0, 2, 4, 6, 8, 10]}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px', fontSize: '10px' }}
            itemStyle={{ color: '#10b981' }}
          />
          {/* Average Line */}
          <ReferenceLine y={avg} label={{ position: 'right', value: `TB: ${avg.toFixed(1)}`, fill: '#666', fontSize: 10 }} stroke="#666" strokeDasharray="3 3" />
          
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke="#10b981" 
            strokeWidth={3}
            dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#000' }}
            activeDot={{ r: 6, strokeWidth: 0 }}
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScoreHistoryChart;
