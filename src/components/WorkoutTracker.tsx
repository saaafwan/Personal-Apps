import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle2, ChevronRight, Dumbbell } from 'lucide-react';
import { Workout, Exercise, Set } from '../types';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface WorkoutTrackerProps {
  workouts: Workout[];
  onAddWorkout: (workout: Workout) => void;
  onUpdateWorkout: (workout: Workout) => void;
  onDeleteWorkout: (id: string) => void;
}

export const WorkoutTracker: React.FC<WorkoutTrackerProps> = ({ 
  workouts, 
  onAddWorkout, 
  onUpdateWorkout,
  onDeleteWorkout 
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newWorkoutName, setNewWorkoutName] = useState('');
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<string | null>(null);

  const handleCreateWorkout = () => {
    if (!newWorkoutName.trim()) return;
    const newWorkout: Workout = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      name: newWorkoutName,
      exercises: []
    };
    onAddWorkout(newWorkout);
    setNewWorkoutName('');
    setIsAdding(false);
    setExpandedWorkoutId(newWorkout.id);
  };

  const addExercise = (workoutId: string) => {
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    const newExercise: Exercise = {
      id: crypto.randomUUID(),
      name: 'New Exercise',
      sets: [{ id: crypto.randomUUID(), reps: 0, weight: 0, isCompleted: false }]
    };

    onUpdateWorkout({
      ...workout,
      exercises: [...workout.exercises, newExercise]
    });
  };

  const updateExerciseName = (workoutId: string, exerciseId: string, name: string) => {
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    onUpdateWorkout({
      ...workout,
      exercises: workout.exercises.map(e => e.id === exerciseId ? { ...e, name } : e)
    });
  };

  const addSet = (workoutId: string, exerciseId: string) => {
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    onUpdateWorkout({
      ...workout,
      exercises: workout.exercises.map(e => {
        if (e.id === exerciseId) {
          return {
            ...e,
            sets: [...e.sets, { id: crypto.randomUUID(), reps: 0, weight: 0, isCompleted: false }]
          };
        }
        return e;
      })
    });
  };

  const updateSet = (workoutId: string, exerciseId: string, setId: string, updates: Partial<Set>) => {
    const workout = workouts.find(w => w.id === workoutId);
    if (!workout) return;

    onUpdateWorkout({
      ...workout,
      exercises: workout.exercises.map(e => {
        if (e.id === exerciseId) {
          return {
            ...e,
            sets: e.sets.map(s => s.id === setId ? { ...s, ...updates } : s)
          };
        }
        return e;
      })
    });
  };

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-black uppercase tracking-tighter">Live Session</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="bg-neon text-black px-6 h-12 font-black text-xs uppercase tracking-widest transition-transform hover:scale-105 active:scale-95"
        >
          Begin Workout
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="border-grid p-8 rounded-3xl bg-white/5 backdrop-blur-md space-y-6"
          >
            <input
              autoFocus
              type="text"
              placeholder="Session Name (e.g. Push Day)"
              className="w-full text-4xl font-black border-none focus:ring-0 p-0 placeholder:text-white/10 bg-transparent uppercase"
              value={newWorkoutName}
              onChange={(e) => setNewWorkoutName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateWorkout()}
            />
            <div className="flex gap-4">
              <button
                onClick={handleCreateWorkout}
                className="bg-white text-black px-8 py-3 text-xs font-black uppercase tracking-widest"
              >
                Confirm
              </button>
              <button
                onClick={() => setIsAdding(false)}
                className="text-white/40 px-6 py-3 text-xs font-black uppercase tracking-widest hover:text-white"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-6">
        {workouts.length === 0 ? (
          <div className="text-center py-24 border-grid rounded-3xl border-dashed opacity-20">
            <p className="text-sm font-black uppercase tracking-[0.3em]">No active sessions found</p>
          </div>
        ) : (
          workouts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((workout) => {
            const isExpanded = expandedWorkoutId === workout.id;
            return (
              <motion.div
                layout
                key={workout.id}
                className={cn(
                  "rounded-3xl border transition-all overflow-hidden",
                  isExpanded ? "border-neon bg-white/5 shadow-[0_0_50px_-12px_rgba(212,255,0,0.1)]" : "border-grid hover:border-white/30"
                )}
              >
                <div 
                  onClick={() => setExpandedWorkoutId(isExpanded ? null : workout.id)}
                  className="p-8 cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-6">
                    <div className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors border",
                      isExpanded ? "bg-neon text-black border-neon" : "bg-white/5 text-white/40 border-white/10"
                    )}>
                      <Dumbbell size={24} />
                    </div>
                    <div>
                      <h3 className="font-black text-2xl uppercase leading-none mb-2">{workout.name}</h3>
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] font-black text-neon uppercase tracking-widest">
                          {format(new Date(workout.date), 'MMM d, h:mm a')}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-white/10" />
                        <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">
                          {workout.exercises.length} Exercises
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteWorkout(workout.id);
                      }}
                      className="p-3 text-white/20 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                    <div className={cn("transition-transform duration-300", isExpanded && "rotate-90 text-neon")}>
                      <ChevronRight size={24} />
                    </div>
                  </div>
                </div>
                
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-white/5 bg-black/40"
                    >
                      <div className="p-8 space-y-12">
                        {workout.exercises.map((exercise, exIdx) => (
                          <div key={exercise.id} className="space-y-6">
                            <div className="flex justify-between items-end">
                              <div className="space-y-1">
                                <div className="text-[10px] font-black text-neon uppercase tracking-[0.3em]">Module {String(exIdx + 1).padStart(2, '0')}</div>
                                <input
                                  className="bg-transparent text-2xl font-black border-none focus:ring-0 p-0 placeholder:text-white/10 uppercase"
                                  value={exercise.name}
                                  onChange={(e) => updateExerciseName(workout.id, exercise.id, e.target.value)}
                                />
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              <div className="grid grid-cols-12 gap-6 px-4 mb-2">
                                <span className="col-span-1 text-[10px] font-black text-white/20 uppercase tracking-widest">Id</span>
                                <span className="col-span-4 text-[10px] font-black text-white/20 uppercase tracking-widest">Load [kg]</span>
                                <span className="col-span-4 text-[10px] font-black text-white/20 uppercase tracking-widest">Reps</span>
                                <span className="col-span-3"></span>
                              </div>
                              
                              {exercise.sets.map((set, idx) => (
                                <div key={set.id} className="grid grid-cols-12 gap-6 items-center px-4 py-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                                  <span className="col-span-1 font-mono font-black text-white/20">{(idx + 1).toString().padStart(2, '0')}</span>
                                  <input 
                                    type="number"
                                    className="col-span-4 bg-transparent border-none p-0 text-xl font-black font-mono focus:ring-0 outline-none placeholder:text-white/5"
                                    value={set.weight || ''}
                                    placeholder="00.0"
                                    onChange={(e) => updateSet(workout.id, exercise.id, set.id, { weight: Number(e.target.value) })}
                                  />
                                  <input 
                                    type="number"
                                    className="col-span-4 bg-transparent border-none p-0 text-xl font-black font-mono focus:ring-0 outline-none placeholder:text-white/5"
                                    value={set.reps || ''}
                                    placeholder="00"
                                    onChange={(e) => updateSet(workout.id, exercise.id, set.id, { reps: Number(e.target.value) })}
                                  />
                                  <div className="col-span-3 flex justify-end">
                                    <button 
                                      onClick={() => updateSet(workout.id, exercise.id, set.id, { isCompleted: !set.isCompleted })}
                                      className={cn(
                                        "w-10 h-10 rounded-xl flex items-center justify-center transition-all border",
                                        set.isCompleted ? "bg-neon border-neon text-black" : "bg-transparent border-white/10 text-white/20 hover:border-neon hover:text-neon"
                                      )}
                                    >
                                      <CheckCircle2 size={18} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                              
                              <button 
                                onClick={() => addSet(workout.id, exercise.id)}
                                className="w-full py-3 border-2 border-dashed border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white/30 hover:border-white/20 hover:text-white transition-all"
                              >
                                + Interface New Set
                              </button>
                            </div>
                          </div>
                        ))}
                        
                        <button
                          onClick={() => addExercise(workout.id)}
                          className="w-full h-16 bg-white text-black flex items-center justify-center gap-3 text-xs font-black uppercase tracking-[0.3em] transition-transform active:scale-95 shadow-xl"
                        >
                          <Plus size={20} />
                          Integrate Module
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
