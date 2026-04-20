import React, { useState } from 'react';
import { generatePersonalizedWorkout, GeneratedWorkout } from '../services/geminiService';
import { Sparkles, Loader2, Play, ChevronRight, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Workout } from '../types';

interface AIWorkoutCoachProps {
  onSaveWorkout: (workout: Workout) => void;
}

export const AIWorkoutCoach: React.FC<AIWorkoutCoachProps> = ({ onSaveWorkout }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState<GeneratedWorkout | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const workout = await generatePersonalizedWorkout(prompt);
      setGenerated(workout);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!generated) return;
    
    onSaveWorkout({
      id: crypto.randomUUID(),
      name: generated.name,
      date: new Date().toISOString(),
      exercises: generated.exercises.map(ex => ({
        id: crypto.randomUUID(),
        name: ex.name,
        sets: Array(ex.sets).fill(null).map(() => ({
          weight: 0,
          reps: parseInt(ex.reps) || 0,
          completed: false
        }))
      }))
    });
    
    setGenerated(null);
    setPrompt('');
  };

  return (
    <div className="space-y-12">
      <div className="space-y-6">
        <h2 className="text-4xl font-black uppercase tracking-tighter">AI Protocol Architect</h2>
        <p className="text-white/40 text-sm font-medium tracking-tight leading-relaxed max-w-xl">
          Deploy deep-learning heuristic intelligence to architect your next training evolution. 
          Define goals, constraints, or current energy levels.
        </p>

        <div className="flex flex-col gap-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., I have 45 mins, access to a full gym, and I want to destroy my back and biceps."
            className="w-full bg-white/5 border-grid rounded-3xl p-6 min-h-[120px] font-medium text-sm text-white focus:border-neon focus:ring-0 outline-none transition-all placeholder:text-white/10"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className={cn(
              "w-full h-16 rounded-2xl flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.3em] transition-all active:scale-95 disabled:opacity-50",
              loading ? "bg-white/10 text-white" : "bg-neon text-black shadow-[0_0_30px_rgba(212,255,0,0.3)]"
            )}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Sparkles size={18} />
            )}
            {loading ? 'Synthesizing Protocol...' : 'Initialize Generation'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {generated && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-sm relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-neon/10 blur-[60px] -mr-8 -mt-8" />
            
            <div className="relative z-10 space-y-8">
              <div className="space-y-2">
                <h3 className="text-2xl font-black uppercase tracking-tight text-neon">{generated.name}</h3>
                <p className="text-xs font-medium text-white/40 italic">{generated.description}</p>
              </div>

              <div className="space-y-4">
                {generated.exercises.map((ex, i) => (
                  <div key={i} className="flex items-center gap-6 p-4 bg-white/5 rounded-2xl border border-white/5 group">
                    <div className="w-10 h-10 rounded-xl bg-neon/10 flex items-center justify-center text-neon font-black text-xs font-mono">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-black uppercase tracking-widest">{ex.name}</div>
                      <div className="text-[10px] font-bold text-white/20 uppercase tracking-[0.2em] mt-1">
                        {ex.sets} SETS × {ex.reps} REPS
                      </div>
                    </div>
                    <div className="text-[10px] italic text-white/40 group-hover:text-white transition-colors max-w-[150px] text-right">
                      {ex.notes}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSave}
                className="w-full h-14 bg-white text-black rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-transform active:scale-95"
              >
                <Save size={16} />
                Deploy Protocol to Field
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
