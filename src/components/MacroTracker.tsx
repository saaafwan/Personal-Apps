import React, { useState, useMemo } from 'react';
import { Plus, Utensils, Flame, Beef, Wheat, Droplets } from 'lucide-react';
import { FoodLog, MacroGoals } from '../types';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface MacroTrackerProps {
  logs: FoodLog[];
  goals: MacroGoals;
  onAddLog: (log: FoodLog) => void;
  onUpdateGoals: (goals: MacroGoals) => void;
}

export const MacroTracker: React.FC<MacroTrackerProps> = ({ logs, goals, onAddLog, onUpdateGoals }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  const totals = useMemo(() => {
    return logs.reduce((acc, log) => ({
      calories: acc.calories + log.calories,
      protein: acc.protein + log.protein,
      carbs: acc.carbs + log.carbs,
      fat: acc.fat + log.fat,
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [logs]);

  const handleAddLog = () => {
    if (!formData.name || !formData.calories) return;
    onAddLog({
      id: crypto.randomUUID(),
      name: formData.name,
      calories: Number(formData.calories),
      protein: Number(formData.protein) || 0,
      carbs: Number(formData.carbs) || 0,
      fat: Number(formData.fat) || 0,
      time: new Date().toISOString(),
    });
    setFormData({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    setIsAdding(false);
  };

  const macroProgress = (current: number, target: number, label: string, color: string) => {
    const percentage = Math.min((current / target) * 100, 100);
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <span className="text-[10px] font-black uppercase opacity-60 tracking-widest">{label}</span>
          <span className="text-2xl font-black">
            {current}
            <span className="text-sm opacity-50 ml-1">g</span>
          </span>
        </div>
        <div className="w-full h-1 bg-white/10 overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            className={cn("h-full", color)}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-12">
      {/* Daily Fuel Section */}
      <div className="border-grid p-8 bg-white/5 backdrop-blur-sm rounded-3xl flex flex-col justify-between">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-8">Daily Fuel</div>
          <div className="mb-12">
            <div className="text-xs font-bold uppercase text-neon tracking-widest mb-1">Calories Remaining</div>
            <div className="macro-val flex items-baseline gap-2">
              {goals.calories - totals.calories}
              <span className="text-base font-black opacity-30 mt-auto">kcal</span>
            </div>
          </div>
          
          <div className="space-y-8">
            {macroProgress(totals.protein, goals.protein, "Protein", "bg-neon")}
            {macroProgress(totals.carbs, goals.carbs, "Carbs", "bg-white/40")}
            {macroProgress(totals.fat, goals.fat, "Fats", "bg-white/40")}
          </div>
        </div>
        
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest pt-8 mt-12 border-t border-white/10 text-gray-500">
          <div className="text-neon flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-neon animate-pulse" />
            Energy Stat: Active
          </div>
          <div>{Math.round((totals.calories / goals.calories) * 100)}% Consumed</div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black uppercase tracking-tighter">Meal Log</h2>
          <button
            onClick={() => setIsAdding(true)}
            className="h-10 px-6 border border-white/20 text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:bg-white hover:text-black"
          >
            + Add Intake
          </button>
        </div>

        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="border-grid p-8 rounded-3xl bg-[#111] space-y-6"
            >
              <input
                autoFocus
                className="w-full text-2xl font-black bg-transparent border-none focus:ring-0 p-0 placeholder:text-white/10 uppercase"
                placeholder="Description"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[
                  { label: 'Calories', field: 'calories', color: 'text-neon' },
                  { label: 'Protein', field: 'protein', color: 'text-white' },
                  { label: 'Carbs', field: 'carbs', color: 'text-white' },
                  { label: 'Fat', field: 'fat', color: 'text-white' }
                ].map(item => (
                  <div key={item.field} className="space-y-2">
                    <label className={cn("text-[10px] font-black uppercase tracking-widest opacity-40", item.color)}>{item.label}</label>
                    <input 
                      type="number" 
                      className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-sm font-mono focus:border-neon focus:ring-0 transition-colors" 
                      value={formData[item.field as keyof typeof formData]} 
                      onChange={e => setFormData({ ...formData, [item.field]: e.target.value })} 
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-4 pt-4">
                <button 
                  onClick={handleAddLog} 
                  className="flex-1 bg-neon text-black px-6 py-4 font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-transform"
                >
                  Confirm Entry
                </button>
                <button onClick={() => setIsAdding(false)} className="px-6 py-4 text-[10px] font-black uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity">Discard</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          {logs.length === 0 ? (
            <div className="text-center py-20 border-grid rounded-3xl border-dashed opacity-20">
              <p className="text-sm font-black uppercase tracking-widest">No fuel recorded today</p>
            </div>
          ) : (
            logs.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).map(log => (
              <div key={log.id} className="group grid grid-cols-12 items-center p-6 bg-white/5 border border-transparent hover:border-white/10 rounded-3xl transition-all">
                <div className="col-span-8">
                  <h4 className="font-black text-lg uppercase leading-tight mb-1">{log.name}</h4>
                  <div className="flex gap-4 text-[10px] font-black uppercase tracking-widest opacity-30">
                    <span>{format(new Date(log.time), 'h:mm a')}</span>
                    <span>P: {log.protein}g</span>
                    <span>C: {log.carbs}g</span>
                    <span>F: {log.fat}g</span>
                  </div>
                </div>
                <div className="col-span-4 text-right">
                  <div className="macro-val !text-2xl">{log.calories}</div>
                  <div className="text-[10px] font-black opacity-20 uppercase tracking-widest leading-none">kcal</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

