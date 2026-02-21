
import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine 
} from 'recharts';

interface PredictionChartProps {
  data: number[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    let status = "Cần cố gắng";
    let color = "#ef4444";
    if (value >= 80) { status = "Xuất sắc"; color = "#10b981"; }
    else if (value >= 65) { status = "Ổn định"; color = "#3b82f6"; }
    else if (value >= 50) { status = "Trung bình"; color = "#f59e0b"; }

    return (
      <div className="bg-black/90 border border-white/10 backdrop-blur-md p-3 rounded-xl shadow-2xl">
        <p className="text-[10px] font-black text-slate-500 uppercase mb-1">{label}</p>
        <div className="flex items-center gap-2">
          <span className="text-xl font-black text-white">{value}%</span>
          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded uppercase" style={{ backgroundColor: `${color}20`, color }}>
            {status}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const PredictionChart: React.FC<PredictionChartProps> = ({ data }) => {
  // Đảm bảo dữ liệu luôn có ít nhất một mảng mặc định nếu AI trả về lỗi
  const safeData = data && data.length > 0 ? data : [50, 52, 55, 53, 58, 60, 62];
  
  const chartData = safeData.map((val, idx) => ({
    day: `Ngày ${idx + 1}`,
    grade: Math.round(val)
  }));

  return (
    <div className="h-[300px] w-full mt-4 group">
      <div className="flex justify-between items-center mb-4 px-2">
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-[9px] font-bold text-slate-500 uppercase">Dự đoán điểm</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-white/10 border border-dashed border-white/30"></span>
            <span className="text-[9px] font-bold text-slate-500 uppercase">Ngưỡng an toàn (50%)</span>
          </div>
        </div>
        <span className="text-[8px] font-black text-emerald-500/50 uppercase tracking-widest italic">Simulated by AI</span>
      </div>
      
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="predictionGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
              <stop offset="50%" stopColor="#10b981" stopOpacity={0.1}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid 
            strokeDasharray="4 4" 
            stroke="#ffffff05" 
            vertical={false} 
          />
          
          <XAxis 
            dataKey="day" 
            stroke="#475569" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            tick={{ fontWeight: 600 }}
            dy={10}
          />
          
          <YAxis 
            stroke="#475569" 
            fontSize={9} 
            tickLine={false} 
            axisLine={false}
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
          />
          
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff10', strokeWidth: 1 }} />
          
          {/* Baseline Reference */}
          <ReferenceLine y={50} stroke="#ffffff10" strokeDasharray="5 5" />
          
          {/* Main Prediction Area */}
          <Area 
            type="monotone" 
            dataKey="grade" 
            stroke="#10b981" 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#predictionGradient)" 
            animationDuration={2000}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 0, fill: '#fff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
      
      {/* Legend / Info footer */}
      <div className="mt-4 grid grid-cols-3 gap-2 px-2">
        <div className="p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
          <p className="text-[8px] font-black text-emerald-500 uppercase mb-1">Xu hướng</p>
          <p className="text-xs font-bold text-white">
            {chartData[chartData.length-1].grade > chartData[0].grade ? '📈 Tăng trưởng' : '📉 Cần chú ý'}
          </p>
        </div>
        <div className="p-2 bg-blue-500/5 rounded-lg border border-blue-500/10">
          <p className="text-[8px] font-black text-blue-500 uppercase mb-1">Đỉnh dự kiến</p>
          <p className="text-xs font-bold text-white">{Math.max(...safeData).toFixed(0)}%</p>
        </div>
        <div className="p-2 bg-pink-500/5 rounded-lg border border-pink-500/10">
          <p className="text-[8px] font-black text-pink-500 uppercase mb-1">Mức thấp nhất</p>
          <p className="text-xs font-bold text-white">{Math.min(...safeData).toFixed(0)}%</p>
        </div>
      </div>
    </div>
  );
};

export default PredictionChart;
