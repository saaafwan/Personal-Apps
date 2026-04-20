import React, { useState, useMemo } from 'react';
import { ProgressEntry, Workout } from '../types';
import { Plus, BarChart3, TrendingUp, ChevronLeft, Target, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, startOfWeek, endOfWeek, isWithinInterval, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface ProgressTrackerProps {
  entries: ProgressEntry[];
  workouts: Workout[];
  onAddEntry: (entry: ProgressEntry) => void;
}

type AnalyticsMode = 'BODY' | 'TRAINING';
type TimeRange = 'WEEK' | 'MONTH' | 'YEAR';

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({ entries, workouts, onAddEntry }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [weight, setWeight] = useState('');
  const [mode, setMode] = useState<AnalyticsMode>('BODY');
  const [timeRange, setTimeRange] = useState<TimeRange>('MONTH');
  const [selectedExerciseTrend, setSelectedExerciseTrend] = useState<string | null>(null);

  const handleAddEntry = () => {
    if (!weight) return;
    onAddEntry({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      weight: Number(weight),
    });
    setWeight('');
    setIsAdding(false);
  };

  const chartData = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(entry => ({
      ...entry,
      dateFormatted: format(new Date(entry.date), 'MM/dd'),
    }));

  const latestWeight = entries.length > 0 
    ? entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].weight 
    : null;

  // Training Analytics Logic
  const volumeData = useMemo(() => {
    const data = workouts.map(w => {
      const volume = w.exercises.reduce((acc, ex) => {
        return acc + ex.sets.reduce((sAcc, s) => s.completed ? sAcc + (s.weight * s.reps) : sAcc, 0);
      }, 0);
      return {
        date: w.date,
        formattedDate: format(new Date(w.date), 'MM/dd'),
        volume
      };
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const now = new Date();
    let interval: { start: Date; end: Date };
    
    if (timeRange === 'WEEK') interval = { start: startOfWeek(now), end: endOfWeek(now) };
    else if (timeRange === 'MONTH') interval = { start: startOfMonth(now), end: endOfMonth(now) };
    else interval = { start: startOfYear(now), end: endOfYear(now) };

    return data.filter(d => isWithinInterval(new Date(d.date), interval));
  }, [workouts, timeRange]);

  const exerciseOptions = useMemo(() => {
    const names = new Set<string>();
    workouts.forEach(w => w.exercises.forEach(ex => names.add(ex.name)));
    return Array.from(names);
  }, [workouts]);

  const exerciseTrendData = useMemo(() => {
    if (!selectedExerciseTrend) return [];
    
    return workouts
      .filter(w => w.exercises.some(ex => ex.name === selectedExerciseTrend))
      .map(w => {
        const ex = w.exercises.find(e => e.name === selectedExerciseTrend);
        const maxWeight = ex ? Math.max(...ex.sets.filter(s => s.completed).map(s => s.weight), 0) : 0;
        return {
          date: w.date,
          formattedDate: format(new Date(w.date), 'MM/dd'),
          weight: maxWeight
        };
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [workouts, selectedExerciseTrend]);

  return (
    <div className="space-y-12">
      <div className="flex bg-white/5 border-grid p-1.5 rounded-2xl w-fit mx-auto">
        <button
          onClick={() => setMode('BODY')}
          className={cn(
            "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            mode === 'BODY' ? "bg-white text-black shadow-lg" : "text-white/40 hover:text-white"
          )}
        >
          Mass Telemetry
        </button>
        <button
          onClick={() => setMode('TRAINING')}
          className={cn(
            "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            mode === 'TRAINING' ? "bg-white text-black shadow-lg" : "text-white/40 hover:text-white"
          )}
        >
          Load Vectors
        </button>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'BODY' ? (
          <motion.div
            key="body"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-sm">
                <div className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-4">Current Mass</div>
                <div className="flex items-baseline gap-2">
                  <span className="macro-val leading-none">{latestWeight || '--'}</span>
                  <span className="text-sm font-black text-white/20 uppercase tracking-widest italic">kg / 2026</span>
                </div>
              </div>
              <div className="bg-neon p-8 rounded-3xl text-black">
                <div className="text-[10px] font-black opacity-60 uppercase tracking-[0.2em] mb-4">Net Variance</div>
                <div className="flex items-baseline gap-2">
                  <span className="macro-val leading-none">
                    {entries.length > 1 
                      ? (entries[0].weight - (latestWeight || 0)).toFixed(1)
                      : '0.0'} 
                  </span>
                  <span className="text-sm font-black opacity-60 uppercase tracking-widest italic">kg / Total</span>
                </div>
              </div>
            </div>

            <div className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-sm h-[450px] w-full flex flex-col">
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h2 className="text-xl font-black uppercase tracking-widest">Weight Trajectory</h2>
                  <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-1">Telemetry / 30 Day Window</p>
                </div>
                <button
                  onClick={() => setIsAdding(true)}
                  className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-transform active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                >
                  <Plus size={14} />
                  Data Log
                </button>
              </div>

              <div className="flex-1 w-full">
                {entries.length > 1 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="0" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis 
                        dataKey="dateFormatted" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 9, fontWeight: 900, fill: 'rgba(255,255,255,0.2)' }}
                        dy={20}
                      />
                      <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                      <Tooltip 
                        cursor={{ stroke: 'rgba(212,255,0,0.2)', strokeWidth: 2 }}
                        contentStyle={{ 
                          backgroundColor: '#111',
                          borderRadius: '1.5rem', 
                          border: '1px solid rgba(255,255,255,0.1)',
                          boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)',
                          padding: '16px'
                        }}
                        itemStyle={{ color: '#d4ff00', fontWeight: 900, textTransform: 'uppercase', fontSize: '12px' }}
                        labelStyle={{ color: 'rgba(255,255,255,0.4)', fontWeight: 900, fontSize: '10px', marginBottom: '8px' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#d4ff00" 
                        strokeWidth={4} 
                        dot={{ r: 0 }} 
                        activeDot={{ r: 6, fill: '#d4ff00', strokeWidth: 4, stroke: '#111' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-white/5 font-black uppercase tracking-[0.5em] text-center px-12 italic">
                    Insufficient data points for trajectory analysis
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="training"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-sm">
                 <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-8">Workload Intensity</h3>
                 <div className="flex gap-4">
                   {['WEEK', 'MONTH', 'YEAR'].map(r => (
                     <button
                       key={r}
                       onClick={() => setTimeRange(r as TimeRange)}
                       className={cn(
                         "text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-lg border transition-all",
                         timeRange === r ? "bg-neon text-black border-neon" : "border-white/10 text-white/40 hover:border-white/30"
                       )}
                     >
                       {r}
                     </button>
                   ))}
                 </div>
              </div>
              
              <div className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-sm flex flex-col justify-center">
                 <div className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2">Aggregate Volume</div>
                 <div className="flex items-baseline gap-2">
                   <span className="macro-val leading-none text-neon">
                     {volumeData.reduce((acc, d) => acc + d.volume, 0).toLocaleString()}
                   </span>
                   <span className="text-sm font-black text-white/20 uppercase tracking-widest italic">kg / Interval</span>
                 </div>
              </div>
            </div>

            <div className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-sm h-[400px] flex flex-col">
              <h2 className="text-xl font-black uppercase tracking-widest mb-12">Session Displacement</h2>
              <div className="flex-1">
                {volumeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={volumeData}>
                      <CartesianGrid strokeDasharray="0" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis 
                        dataKey="formattedDate" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 9, fontWeight: 900, fill: 'rgba(255,255,255,0.2)' }}
                      />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ 
                          backgroundColor: '#111',
                          borderRadius: '1rem', 
                          border: '1px solid rgba(255,255,255,0.1)',
                          padding: '12px'
                        }}
                        itemStyle={{ color: '#d4ff00', fontWeight: 900, textTransform: 'uppercase', fontSize: '12px' }}
                        labelStyle={{ color: 'rgba(255,255,255,0.4)', fontWeight: 900, fontSize: '10px' }}
                      />
                      <Bar dataKey="volume" fill="#d4ff00" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-white/5 font-black uppercase tracking-[0.5em] text-center px-12 italic">
                    Zero displacement recorded in this sector
                  </div>
                )}
              </div>
            </div>

            <div className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-sm space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <h2 className="text-xl font-black uppercase tracking-widest leading-none">Component Vectors</h2>
                  <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest mt-1">Exercise Specific Peak Resistance</p>
                </div>
                <select
                  value={selectedExerciseTrend || ''}
                  onChange={(e) => setSelectedExerciseTrend(e.target.value)}
                  className="bg-white/5 border-grid rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest focus:ring-0 focus:border-neon outline-none min-w-[200px]"
                >
                  <option value="">Select Protocol</option>
                  {exerciseOptions.map(opt => (
                    <option key={opt} value={opt} className="bg-black">{opt}</option>
                  ))}
                </select>
              </div>

              <div className="h-[300px]">
                {selectedExerciseTrend && exerciseTrendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={exerciseTrendData}>
                      <CartesianGrid strokeDasharray="0" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis 
                        dataKey="formattedDate" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 9, fontWeight: 900, fill: 'rgba(255,255,255,0.2)' }}
                      />
                      <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                      <Tooltip 
                        cursor={{ stroke: 'rgba(255,255,255,0.1)' }}
                        contentStyle={{ 
                          backgroundColor: '#111',
                          borderRadius: '1rem', 
                          border: '1px solid rgba(255,255,255,0.1)',
                          padding: '12px'
                        }}
                        itemStyle={{ color: '#d4ff00', fontWeight: 900, textTransform: 'uppercase', fontSize: '12px' }}
                        labelStyle={{ color: 'rgba(255,255,255,0.4)', fontWeight: 900, fontSize: '10px' }}
                      />
                      <Line 
                        type="stepAfter" 
                        dataKey="weight" 
                        stroke="#fff" 
                        strokeWidth={2} 
                        dot={{ fill: '#fff', r: 4 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-white/5 font-black uppercase tracking-[0.5em] text-center px-12 italic">
                    Select a component to visualize trend vectors
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed inset-x-8 bottom-32 mx-auto max-w-md bg-[#111] p-8 rounded-3xl border border-white/10 shadow-2xl z-50 flex items-center gap-6"
          >
            <div className="flex-1">
              <label className="block text-[10px] font-black text-neon uppercase tracking-widest mb-2 ml-1">Current Measurement [KG]</label>
              <input 
                autoFocus
                type="number" 
                step="0.1"
                className="w-full text-4xl font-black font-mono border-none focus:ring-0 p-0 bg-transparent text-white"
                placeholder="00.0"
                value={weight}
                onChange={e => setWeight(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddEntry()}
              />
            </div>
            <button 
              onClick={handleAddEntry}
              className="bg-neon text-black w-16 h-16 rounded-2xl flex items-center justify-center transition-transform active:scale-90"
            >
              <Plus size={28} />
            </button>
            <button 
              onClick={() => setIsAdding(false)}
              className="text-white/20 font-black uppercase text-[10px] tracking-widest px-2 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


