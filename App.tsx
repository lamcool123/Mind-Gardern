
import React, { useState, useEffect, useRef } from 'react';
import { 
  PlantHealth, PlantType, PlantData, StudentStats, AIAnalysis, ScoreRecord, StudyPlan 
} from './types';
import { analyzeMindGarden, generateStudyPlan } from './services/geminiService';
import Plant from './components/Plant';
import PlantIcon from './components/PlantIcon';
import PredictionChart from './components/PredictionChart';
import ScoreHistoryChart from './components/ScoreHistoryChart';
import { 
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer 
} from 'recharts';

const STORAGE_KEY = 'mindgarden_v2_pro';

const App: React.FC = () => {
  // --- States ---
  const [plants, setPlants] = useState<PlantData[]>([]);
  const [stats, setStats] = useState<StudentStats>({ studyHours: 0, sleepHours: 8, moodScore: 70, restMinutes: 0 });
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [view, setView] = useState<'garden' | 'scores' | 'rest' | 'ai'>('garden');
  const [loading, setLoading] = useState(false);
  const [expandedScoreId, setExpandedScoreId] = useState<string | null>(null);
  const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);

  // Add Subject Modal State
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [newSubDiff, setNewSubDiff] = useState(5);
  const [newSubFreq, setNewSubFreq] = useState(3);
  const [newSubType, setNewSubType] = useState<PlantType>(PlantType.FLOWER);

  // Rest Timer State
  const [isResting, setIsResting] = useState(false);
  const [restSeconds, setRestSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);

  // Load / Save
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const d = JSON.parse(saved);
        setPlants(d.plants || []);
        setStats(d.stats || { studyHours: 0, sleepHours: 8, moodScore: 70, restMinutes: 0 });
      } catch (e) { console.error("Load error", e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ plants, stats }));
  }, [plants, stats]);

  // Timer Logic
  useEffect(() => {
    if (isResting) {
      timerRef.current = window.setInterval(() => setRestSeconds(s => s + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isResting]);

  const stopRest = () => {
    setStats(prev => ({ ...prev, restMinutes: prev.restMinutes + Math.floor(restSeconds / 60) }));
    setRestSeconds(0);
    setIsResting(false);
  };

  const syncAI = async () => {
    if (plants.length === 0) {
      alert("Hãy thêm ít nhất một môn học trước khi đồng bộ AI.");
      return;
    }
    setLoading(true);
    try {
      const res = await analyzeMindGarden(stats, plants);
      setAnalysis(res);
      setPlants(prev => prev.map(p => ({
        ...p,
        health: Math.max(0, Math.min(100, p.health + (res.burnoutRisk > 60 ? -15 : 5)))
      })));
    } catch (e) { alert("Lỗi kết nối AI. Vui lòng kiểm tra API Key."); }
    finally { setLoading(false); }
  };

  const handleAddSubject = () => {
    if (!newSubName.trim()) return;
    const newPlant: PlantData = {
      id: Date.now().toString(),
      subject: newSubName,
      health: 50,
      growthLevel: 50,
      config: {
        plantType: newSubType,
        studyFrequency: newSubFreq,
        targetDifficulty: newSubDiff
      },
      scores: [],
      streak: 0
    };
    setPlants([...plants, newPlant]);
    setNewSubName('');
    setIsAddingSubject(false);
  };

  const removeSubject = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa môn học này? Dữ liệu điểm số sẽ bị mất.")) {
      setPlants(plants.filter(p => p.id !== id));
    }
  };

  const addScore = (plantId: string, val: number) => {
    if (val < 0 || val > 10) return;
    setPlants(prev => prev.map(p => {
      if (p.id !== plantId) return p;
      const newScore: ScoreRecord = { value: val, date: new Date().toLocaleDateString(), note: 'Cập nhật' };
      return { ...p, scores: [...p.scores, newScore], health: Math.min(100, p.health + 5) };
    }));
  };

  // --- Drag and Drop Handlers ---
  const handleDragStart = (index: number) => {
    setDraggedItemIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedItemIndex === null || draggedItemIndex === index) return;

    const newPlants = [...plants];
    const item = newPlants.splice(draggedItemIndex, 1)[0];
    newPlants.splice(index, 0, item);
    
    setDraggedItemIndex(index);
    setPlants(newPlants);
  };

  const handleDragEnd = () => {
    setDraggedItemIndex(null);
  };

  // Warning System logic
  const getWarnings = () => {
    const warnings = [];
    if (analysis && analysis.burnoutRisk > 70) warnings.push({ type: 'CRITICAL', text: 'Nguy cơ kiệt sức rất cao! Hãy dừng học và nghỉ ngơi.' });
    if (stats.sleepHours < 6) warnings.push({ type: 'INFO', text: 'Giấc ngủ của bạn quá thấp. Não bộ cần phục hồi để ghi nhớ.' });
    if (plants.some(p => p.health < 30)) warnings.push({ type: 'WARN', text: 'Một số mầm non đang héo dần. Hãy dành thời gian chăm sóc.' });
    return warnings;
  };

  const currentWarnings = getWarnings();

  // Visual Atmosphere based on AI
  const getAtmosphereClass = () => {
    if (!analysis) return 'bg-[#0a0a0a]';
    switch (analysis.emotionalWeather) {
      case 'sunny': return 'bg-gradient-to-b from-amber-900/10 to-[#0a0a0a]';
      case 'stormy': return 'bg-gradient-to-b from-indigo-900/20 to-[#0a0a0a]';
      case 'windy': return 'bg-gradient-to-b from-emerald-900/15 to-[#0a0a0a]';
      default: return 'bg-[#0a0a0a]';
    }
  };

  return (
    <div className={`min-h-screen ${getAtmosphereClass()} text-slate-200 font-sans pb-20 transition-all duration-1000`}>
      {/* Critical Alert Bar */}
      {currentWarnings.length > 0 && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-6 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-3 overflow-hidden">
            <span className="animate-pulse bg-red-500 text-black text-[8px] font-black px-1.5 py-0.5 rounded uppercase">Alert</span>
            <div className="flex gap-6 animate-marquee whitespace-nowrap">
              {currentWarnings.map((w, i) => (
                <span key={i} className={`text-[10px] font-bold ${w.type === 'CRITICAL' ? 'text-red-400' : w.type === 'WARN' ? 'text-amber-400' : 'text-blue-400'}`}>
                  • {w.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top Nav */}
      <header className="p-6 border-b border-white/5 flex justify-between items-center max-w-7xl mx-auto backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-500/40 rounded-xl flex items-center justify-center text-xl">🌿</div>
          <div>
            <h1 className="text-xl font-serif italic text-white tracking-tight">MindGarden Pro</h1>
            <p className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em]">AI Powered Student Ecosystem</p>
          </div>
        </div>
        <div className="flex gap-1 bg-black/40 p-1 rounded-xl border border-white/10 backdrop-blur-lg">
          {['garden', 'scores', 'rest', 'ai'].map((v: any) => (
            <button 
              key={v} onClick={() => setView(v)}
              className={`px-5 py-2 rounded-lg text-[10px] font-black tracking-widest uppercase transition-all ${view === v ? 'bg-white text-black' : 'text-slate-500 hover:text-white'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Quick Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Học tập" value={`${stats.studyHours}h`} sub="Hôm nay" color="text-emerald-400" />
          <StatCard label="Nghỉ ngơi" value={`${stats.restMinutes}m`} sub="Tổng cộng" color="text-blue-400" />
          <StatCard label="Mood" value={analysis?.emotionalWeather === 'sunny' ? '☀️' : analysis?.emotionalWeather === 'stormy' ? '⛈️' : analysis?.emotionalWeather === 'windy' ? '💨' : '☁️'} sub="Thời tiết" color="text-pink-400" />
          <button 
            onClick={syncAI} 
            disabled={loading} 
            className="bg-emerald-500 hover:bg-emerald-400 text-black rounded-2xl p-4 flex flex-col items-center justify-center transition-all disabled:opacity-50 group shadow-lg shadow-emerald-500/10"
          >
            <span className="text-[10px] font-black uppercase tracking-widest mb-1 group-hover:scale-110 transition-transform">
              {loading ? 'Processing...' : 'Sync AI'}
            </span>
            <span className="text-lg">🔄</span>
          </button>
        </div>

        {view === 'garden' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <div className="bg-black/40 rounded-[2.5rem] p-12 border border-white/5 min-h-[550px] relative overflow-hidden backdrop-blur-3xl shadow-2xl">
              {/* Background Glow */}
              <div className="absolute -top-24 -left-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>
              
              <div className="absolute top-0 right-0 p-12 text-right">
                <h2 className="text-4xl font-serif text-white mb-2">Hệ sinh thái của tôi</h2>
                <p className="text-slate-500 text-sm max-w-xs ml-auto">Cảm xúc của bạn là bầu trời, kiến thức là những mầm non.</p>
                <button 
                  onClick={() => setIsAddingSubject(true)}
                  className="mt-6 bg-white hover:bg-emerald-500 hover:text-black text-black px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl"
                >
                  Gieo hạt mầm mới
                </button>
              </div>

              <div className="flex flex-wrap justify-center items-end gap-20 mt-32">
                {plants.map((p, index) => (
                  <div 
                    key={p.id} 
                    className={`relative group cursor-grab active:cursor-grabbing transition-all ${draggedItemIndex === index ? 'opacity-20 scale-90' : 'opacity-100'}`}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
                  >
                    {/* Drag Handle Icon Indicator */}
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/10 px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest text-slate-400 pointer-events-none">
                      Drag to Reorder
                    </div>

                    <button 
                      onClick={() => removeSubject(p.id)}
                      className="absolute -top-12 left-1/2 -translate-x-1/2 text-red-500/20 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all text-[8px] font-black uppercase tracking-tighter"
                    >
                      Remove
                    </button>
                    <Plant 
                      subject={p.subject} 
                      health={p.health > 70 ? PlantHealth.BLOOMING : p.health > 30 ? PlantHealth.HEALTHY : PlantHealth.WILTING} 
                      growthLevel={p.health} 
                      plantType={p.config.plantType} 
                    />
                    {/* Health Bar Mini */}
                    <div className="w-12 h-1 bg-white/5 rounded-full mt-4 overflow-hidden mx-auto">
                       <div className={`h-full transition-all duration-1000 ${p.health < 30 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} style={{ width: `${p.health}%` }}></div>
                    </div>
                  </div>
                ))}
                {plants.length === 0 && (
                   <div className="text-center py-20 opacity-40">
                      <p className="text-slate-500 font-serif italic text-2xl mb-4">Mảnh đất đang chờ bạn...</p>
                   </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <GlassCard title="Chỉ số cơ bản">
                  <div className="space-y-8">
                     <RangeInput label="Giờ học tập" value={stats.studyHours} max={12} color="accent-emerald-500" suffix="h" onChange={v => setStats({...stats, studyHours: v})} />
                     <RangeInput label="Tâm trạng" value={stats.moodScore} max={100} color="accent-pink-500" suffix="%" onChange={v => setStats({...stats, moodScore: v})} />
                     <RangeInput label="Giấc ngủ" value={stats.sleepHours} max={12} color="accent-blue-500" suffix="h" onChange={v => setStats({...stats, sleepHours: v})} />
                  </div>
               </GlassCard>
               {analysis && (
                 <GlassCard title="Phân tích tâm lý">
                    <div className="h-56">
                       <ResponsiveContainer width="100%" height="100%">
                          <RadarChart data={analysis.radarData}>
                             <PolarGrid stroke="#ffffff05" />
                             <PolarAngleAxis dataKey="factor" tick={{ fill: '#475569', fontSize: 9, fontWeight: 800 }} />
                             <Radar dataKey="score" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} />
                          </RadarChart>
                       </ResponsiveContainer>
                    </div>
                 </GlassCard>
               )}
            </div>
          </div>
        )}

        {view === 'scores' && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {plants.map(p => (
                  <GlassCard key={p.id}>
                     <div className="flex justify-between items-center mb-6">
                        <h4 className="text-lg font-serif italic">{p.subject}</h4>
                        <div className="flex flex-col items-end">
                           <span className="text-[8px] font-black text-slate-500 uppercase">Mục tiêu</span>
                           <span className="text-xs font-bold text-emerald-500">{p.config.targetDifficulty}/10</span>
                        </div>
                     </div>
                     <div className="flex items-baseline justify-between mb-6">
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black tracking-tighter text-white">
                             {p.scores.length ? (p.scores.reduce((a,b)=>a+b.value,0)/p.scores.length).toFixed(1) : '—'}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 uppercase">TB</span>
                        </div>
                        <button 
                          onClick={() => setExpandedScoreId(expandedScoreId === p.id ? null : p.id)}
                          className={`text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border transition-all ${expandedScoreId === p.id ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-white/10 text-slate-500 hover:text-white'}`}
                        >
                          {expandedScoreId === p.id ? 'Ẩn biểu đồ' : 'Xem lịch sử'}
                        </button>
                     </div>

                     {expandedScoreId === p.id && (
                        <div className="mb-6 animate-in fade-in zoom-in duration-300">
                          <ScoreHistoryChart scores={p.scores} subject={p.subject} />
                        </div>
                     )}

                     <div className="relative">
                        <input 
                          type="number" step="0.1" min="0" max="10" placeholder="Thêm điểm mới..." 
                          className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 text-sm focus:border-emerald-500 outline-none transition-all placeholder:text-slate-700"
                          onKeyDown={(e) => { 
                            if(e.key === 'Enter') { 
                              const val = parseFloat(e.currentTarget.value);
                              if(!isNaN(val)) {
                                addScore(p.id, val); 
                                e.currentTarget.value = ''; 
                              }
                            } 
                          }}
                        />
                        <span className="absolute right-5 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-700 uppercase">Enter để lưu</span>
                     </div>
                  </GlassCard>
                ))}
                {plants.length === 0 && <div className="col-span-full text-center py-20 text-slate-500">Hãy thêm môn học ở tab Vườn để theo dõi điểm số.</div>}
             </div>
             {analysis && (
               <GlassCard title="Biểu đồ dự đoán xu hướng học tập (AI)">
                  <PredictionChart data={analysis.predictedGradeTrend} />
               </GlassCard>
             )}
          </div>
        )}

        {view === 'rest' && (
          <div className="max-w-xl mx-auto py-24 text-center space-y-16 animate-in zoom-in duration-500">
             <div className="relative inline-block">
                <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full"></div>
                <h2 className="text-8xl font-black tracking-tighter text-blue-400 relative font-mono">
                   {Math.floor(restSeconds / 60).toString().padStart(2, '0')}:{(restSeconds % 60).toString().padStart(2, '0')}
                </h2>
             </div>
             <p className="text-slate-500 font-medium italic text-lg max-w-sm mx-auto">"Phục hồi không phải là lười biếng, đó là chuẩn bị cho sự bùng nổ."</p>
             <div className="flex justify-center gap-6">
                {!isResting ? (
                  <button onClick={() => setIsResting(true)} className="px-12 py-5 bg-blue-500 text-black font-black uppercase text-xs tracking-widest rounded-3xl hover:bg-blue-400 transition-all shadow-2xl shadow-blue-500/20">Bắt đầu thiền 🧘</button>
                ) : (
                  <button onClick={stopRest} className="px-12 py-5 bg-red-500 text-black font-black uppercase text-xs tracking-widest rounded-3xl hover:bg-red-400 transition-all">Kết thúc ⏹️</button>
                )}
             </div>
          </div>
        )}

        {view === 'ai' && (
          <div className="space-y-8 animate-in fade-in duration-700">
             {!analysis ? (
               <div className="text-center py-20 bg-white/5 rounded-[3rem] border border-white/5">
                  <p className="text-slate-600 mb-8 font-serif italic text-xl">AI cần thêm dữ liệu để thấu hiểu bạn...</p>
                  <button onClick={() => setView('garden')} className="bg-white text-black px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest">Quay lại vườn</button>
               </div>
             ) : (
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-emerald-500/5 border border-emerald-500/10 p-10 rounded-[3rem] space-y-8 backdrop-blur-3xl shadow-2xl">
                     <div className="flex justify-between items-center">
                        <h3 className="text-emerald-500 font-black uppercase text-[10px] tracking-[0.3em]">AI Synthesis</h3>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full font-bold">Conf: {analysis.confidenceScore}%</span>
                     </div>
                     <p className="text-2xl leading-snug font-serif text-white italic">"{analysis.explanation}"</p>
                     <div className="space-y-4">
                        {analysis.recoveryPlan.map((p, i) => (
                          <div key={i} className="flex gap-4 items-center p-5 bg-black/40 rounded-3xl border border-white/5 group hover:border-emerald-500/30 transition-all">
                             <span className="w-8 h-8 flex items-center justify-center bg-emerald-500 text-black text-xs font-black rounded-xl shrink-0 group-hover:scale-110 transition-transform">{i+1}</span>
                             <span className="text-sm font-medium text-slate-300">{p}</span>
                          </div>
                        ))}
                     </div>
                  </div>

                  <GlassCard title="Lộ trình cá nhân hóa">
                     <button 
                        onClick={async () => { setLoading(true); const p = await generateStudyPlan(plants); setStudyPlan(p); setLoading(false); }}
                        className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all mb-8"
                     >
                        {loading ? 'Đang soạn thảo...' : 'Generate Plan ✨'}
                     </button>
                     {studyPlan && (
                       <div className="space-y-6 max-h-[450px] overflow-y-auto pr-4 custom-scrollbar">
                          {studyPlan.weeks.map(w => (
                            <div key={w.week} className="p-6 bg-black/20 rounded-3xl border border-white/5 hover:border-blue-500/20 transition-all">
                               <p className="text-[10px] font-black text-blue-400 mb-3 uppercase tracking-widest">Tuần {w.week}: {w.theme}</p>
                               <ul className="space-y-3">
                                  {w.tasks.map((t, idx) => (
                                    <li key={idx} className="text-xs text-slate-400 flex gap-2">
                                      <span className="text-blue-500">•</span> {t}
                                    </li>
                                  ))}
                                </ul>
                            </div>
                          ))}
                       </div>
                     )}
                  </GlassCard>
               </div>
             )}
          </div>
        )}
      </main>

      {/* Add Subject Modal */}
      {isAddingSubject && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
           <div className="bg-[#111] border border-white/10 w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in duration-300">
              <h3 className="text-3xl font-serif text-white mb-8">Gieo hạt mầm mới</h3>
              <div className="space-y-8">
                 <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-3">Tên môn học</label>
                    <input 
                      type="text" 
                      value={newSubName} 
                      onChange={(e) => setNewSubName(e.target.value)}
                      placeholder="VD: Quantum Physics, History..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:border-emerald-500 outline-none transition-all"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                       <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Độ khó (1-10)</label>
                       <input 
                         type="number" min="1" max="10" 
                         value={newSubDiff} 
                         onChange={(e) => setNewSubDiff(parseInt(e.target.value))}
                         className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:border-emerald-500 outline-none transition-all"
                       />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Số ngày/tuần</label>
                       <input 
                         type="number" min="1" max="7" 
                         value={newSubFreq} 
                         onChange={(e) => setNewSubFreq(parseInt(e.target.value))}
                         className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:border-emerald-500 outline-none transition-all"
                       />
                    </div>
                 </div>
                 <div>
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-4">Loại thực vật</label>
                    <div className="grid grid-cols-3 gap-3">
                       {Object.values(PlantType).map(type => (
                         <button 
                           key={type}
                           onClick={() => setNewSubType(type as PlantType)}
                           className={`py-4 rounded-2xl text-[10px] font-black uppercase transition-all border flex flex-col items-center gap-2 group ${newSubType === type ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-white/10 text-slate-500 hover:text-white'}`}
                         >
                           <PlantIcon type={type as PlantType} className="w-8 h-8" />
                           <span>{type}</span>
                         </button>
                       ))}
                    </div>
                 </div>
                 <div className="flex gap-4 pt-6">
                    <button onClick={() => setIsAddingSubject(false)} className="flex-1 py-4 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Hủy bỏ</button>
                    <button onClick={handleAddSubject} disabled={!newSubName.trim()} className="flex-1 py-4 bg-emerald-500 text-black font-black uppercase text-[10px] tracking-widest rounded-2xl hover:bg-emerald-400 disabled:opacity-50 transition-all shadow-xl shadow-emerald-500/20">Xác nhận</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Styles for animation */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333;
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

// --- Helper Components ---

const StatCard: React.FC<{ label: string, value: string | React.ReactNode, sub: string, color: string }> = ({ label, value, sub, color }) => (
  <div className="bg-black/40 p-6 rounded-[2rem] border border-white/5 backdrop-blur-2xl">
    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">{label}</p>
    <p className={`text-2xl font-black ${color}`}>{value}</p>
    <p className="text-[8px] font-bold text-slate-600 uppercase mt-1 tracking-tighter">{sub}</p>
  </div>
);

const GlassCard: React.FC<{ title?: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-black/40 p-8 rounded-[2.5rem] border border-white/5 backdrop-blur-2xl shadow-xl">
    {title && <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8">{title}</h3>}
    {children}
  </div>
);

const RangeInput: React.FC<{ label: string, value: number, max: number, color: string, suffix: string, onChange: (v: number) => void }> = ({ label, value, max, color, suffix, onChange }) => (
  <div>
    <div className="flex justify-between mb-3 items-baseline">
      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
      <span className={`text-sm font-black ${color.replace('accent-', 'text-')}`}>{value}{suffix}</span>
    </div>
    <input 
      type="range" min="0" max={max} step={max > 50 ? 1 : 0.5} value={value} 
      onChange={e => onChange(parseFloat(e.target.value))} 
      className={`w-full h-1 bg-white/5 rounded-full appearance-none ${color} transition-all`} 
    />
  </div>
);

export default App;
