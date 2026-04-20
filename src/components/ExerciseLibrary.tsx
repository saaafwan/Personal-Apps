import React, { useState } from 'react';
import { EXERCISE_LIBRARY, ExerciseInfo } from '../exerciseLibrary';
import { Search, Info, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const ExerciseLibrary: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<ExerciseInfo | null>(null);

  const filtered = EXERCISE_LIBRARY.filter(ex => 
    ex.name.toLowerCase().includes(search.toLowerCase()) ||
    ex.primaryMuscles.some(m => m.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col gap-6">
        <h2 className="text-4xl font-black uppercase tracking-tighter">Knowledge Base</h2>
        <div className="relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20" size={20} />
          <input
            type="text"
            placeholder="Search exercises or muscles..."
            className="w-full bg-white/5 border-grid rounded-2xl py-5 pl-16 pr-6 font-black uppercase text-sm tracking-widest focus:border-neon focus:ring-0 outline-none transition-all placeholder:text-white/5"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.map(ex => (
          <motion.div
            layout
            key={ex.name}
            onClick={() => setSelectedExercise(selectedExercise?.name === ex.name ? null : ex)}
            className={cn(
              "border-grid p-6 rounded-3xl cursor-pointer transition-all hover:bg-white/5",
              selectedExercise?.name === ex.name && "border-neon bg-white/5"
            )}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight">{ex.name}</h3>
                <div className="flex gap-2 mt-1">
                  {ex.primaryMuscles.map(m => (
                    <span key={m} className="text-[9px] font-black uppercase tracking-widest text-neon border border-neon/30 px-2 py-0.5 rounded-full">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-[10px] font-black uppercase tracking-widest opacity-20">
                {ex.category}
              </div>
            </div>

            <AnimatePresence>
              {selectedExercise?.name === ex.name && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-8 space-y-8 border-t border-white/5 mt-6">
                    <div className="space-y-2">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Codex / Description</h4>
                       <p className="text-sm text-white/60 leading-relaxed font-medium">{ex.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                       <div className="space-y-2">
                         <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Primary Targets</h4>
                         <ul className="space-y-1">
                            {ex.primaryMuscles.map(m => (
                              <li key={m} className="text-xs font-black uppercase text-neon flex items-center gap-2">
                                <div className="w-1 h-1 bg-neon rounded-full" />
                                {m}
                              </li>
                            ))}
                         </ul>
                       </div>
                       <div className="space-y-2">
                         <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Support Assets</h4>
                         <ul className="space-y-1 text-white/40">
                            {ex.secondaryMuscles.map(m => (
                              <li key={m} className="text-xs font-black uppercase flex items-center gap-2">
                                <div className="w-1 h-1 bg-white/20 rounded-full" />
                                {m}
                              </li>
                            ))}
                         </ul>
                       </div>
                    </div>

                    <div className="space-y-4">
                       <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Protocol / Proper Form</h4>
                       <div className="space-y-3">
                         {ex.form.map((f, i) => (
                           <div key={i} className="flex gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                             <span className="font-mono font-black text-neon opacity-40">0{i+1}</span>
                             <p className="text-xs font-medium text-white/80 leading-normal">{f}</p>
                           </div>
                         ))}
                       </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
