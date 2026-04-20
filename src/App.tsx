/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { WorkoutTracker } from './components/WorkoutTracker';
import { MacroTracker } from './components/MacroTracker';
import { ProgressTracker } from './components/ProgressTracker';
import { ExerciseLibrary } from './components/ExerciseLibrary';
import { AIWorkoutCoach } from './components/AIWorkoutCoach';
import { Workout, FoodLog, ProgressEntry, MacroGoals, TabType } from './types';
import { Dumbbell, Utensils, TrendingUp, Settings, BookOpen, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

const INITIAL_GOALS: MacroGoals = {
  calories: 2500,
  protein: 180,
  carbs: 250,
  fat: 70,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('workout');
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [progressEntries, setProgressEntries] = useState<ProgressEntry[]>([]);
  const [macroGoals, setMacroGoals] = useState<MacroGoals>(INITIAL_GOALS);

  // Persistence
  useEffect(() => {
    const savedWorkouts = localStorage.getItem('workouts');
    const savedFood = localStorage.getItem('foodLogs');
    const savedProgress = localStorage.getItem('progress');
    const savedGoals = localStorage.getItem('macroGoals');

    if (savedWorkouts) setWorkouts(JSON.parse(savedWorkouts));
    if (savedFood) setFoodLogs(JSON.parse(savedFood));
    if (savedProgress) setProgressEntries(JSON.parse(savedProgress));
    if (savedGoals) setMacroGoals(JSON.parse(savedGoals));
  }, []);

  useEffect(() => {
    localStorage.setItem('workouts', JSON.stringify(workouts));
  }, [workouts]);

  useEffect(() => {
    localStorage.setItem('foodLogs', JSON.stringify(foodLogs));
  }, [foodLogs]);

  useEffect(() => {
    localStorage.setItem('progress', JSON.stringify(progressEntries));
  }, [progressEntries]);

  useEffect(() => {
    localStorage.setItem('macroGoals', JSON.stringify(macroGoals));
  }, [macroGoals]);

  const addWorkout = (w: Workout) => setWorkouts([...workouts, w]);
  const updateWorkout = (updated: Workout) => setWorkouts(workouts.map(w => w.id === updated.id ? updated : w));
  const deleteWorkout = (id: string) => setWorkouts(workouts.filter(w => w.id !== id));
  
  const addFoodLog = (l: FoodLog) => setFoodLogs([...foodLogs, l]);
  const addProgressEntry = (e: ProgressEntry) => setProgressEntries([...progressEntries, e]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-neon selection:text-black">
      {/* Decorative vertical lines */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] flex justify-between px-8">
        <div className="w-px h-full bg-white" />
        <div className="w-px h-full bg-white hidden sm:block" />
        <div className="w-px h-full bg-white hidden lg:block" />
        <div className="w-px h-full bg-white" />
      </div>

      <div className="max-w-4xl mx-auto px-6 pt-12 pb-40 relative z-10">
        <header className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8">
            <div className="space-y-4">
              <h1 className="big-header flex flex-col">
                <span className="opacity-20">HUB</span>
                <span className="text-neon">{activeTab.toUpperCase().slice(0, 3)}</span>
              </h1>
              <p className="text-xs font-black uppercase tracking-[0.5em] opacity-40 ml-2">
                Operational Status: Nominal // Week 12
              </p>
            </div>
            
            <div className="flex flex-wrap gap-x-8 gap-y-4 text-[10px] font-black uppercase tracking-widest text-white/20">
              <button 
                onClick={() => setActiveTab('workout')}
                className={cn("hover:text-neon transition-colors", activeTab === 'workout' && "text-neon")}
              >
                Log
              </button>
              <button 
                onClick={() => setActiveTab('coach')}
                className={cn("hover:text-neon transition-colors", activeTab === 'coach' && "text-neon")}
              >
                Coach
              </button>
              <button 
                onClick={() => setActiveTab('library')}
                className={cn("hover:text-neon transition-colors", activeTab === 'library' && "text-neon")}
              >
                Codex
              </button>
              <button 
                onClick={() => setActiveTab('macros')}
                className={cn("hover:text-neon transition-colors", activeTab === 'macros' && "text-neon")}
              >
                Fuel
              </button>
              <button 
                onClick={() => setActiveTab('progress')}
                className={cn("hover:text-neon transition-colors", activeTab === 'progress' && "text-neon")}
              >
                Stats
              </button>
            </div>
          </div>
        </header>

        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'workout' && (
                <WorkoutTracker 
                  workouts={workouts} 
                  onAddWorkout={addWorkout} 
                  onUpdateWorkout={updateWorkout}
                  onDeleteWorkout={deleteWorkout} 
                />
              )}
              {activeTab === 'coach' && (
                <AIWorkoutCoach onSaveWorkout={addWorkout} />
              )}
              {activeTab === 'library' && (
                <ExerciseLibrary />
              )}
              {activeTab === 'macros' && (
                <MacroTracker 
                  logs={foodLogs} 
                  goals={macroGoals} 
                  onAddLog={addFoodLog} 
                  onUpdateGoals={setMacroGoals} 
                />
              )}
              {activeTab === 'progress' && (
                <ProgressTracker 
                  entries={progressEntries} 
                  workouts={workouts}
                  onAddEntry={addProgressEntry} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Industrial Style Nav */}
      <nav className="fixed bottom-12 left-0 right-0 px-8 z-40">
        <div className="max-w-xl mx-auto grid grid-cols-5 bg-white/5 backdrop-blur-3xl border-grid rounded-2xl overflow-hidden shadow-2xl">
          <button
            onClick={() => setActiveTab('workout')}
            className={cn(
              "flex flex-col items-center gap-1 py-5 border-r border-white/5 transition-all",
              activeTab === 'workout' ? "bg-neon text-black" : "text-white/40 hover:text-white"
            )}
          >
            <Dumbbell size={20} />
            <span className="text-[8px] font-black uppercase tracking-tighter">Combat</span>
          </button>
          
          <button
            onClick={() => setActiveTab('coach')}
            className={cn(
              "flex flex-col items-center gap-1 py-5 border-r border-white/5 transition-all text-center",
              activeTab === 'coach' ? "bg-neon text-black" : "text-white/40 hover:text-white"
            )}
          >
            <Sparkles size={20} />
            <span className="text-[8px] font-black uppercase tracking-tighter">Coach</span>
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={cn(
              "flex flex-col items-center gap-1 py-5 border-r border-white/5 transition-all",
              activeTab === 'library' ? "bg-neon text-black" : "text-white/40 hover:text-white"
            )}
          >
            <BookOpen size={20} />
            <span className="text-[8px] font-black uppercase tracking-tighter">Codex</span>
          </button>
          
          <button
            onClick={() => setActiveTab('macros')}
            className={cn(
              "flex flex-col items-center gap-1 py-5 border-r border-white/5 transition-all",
              activeTab === 'macros' ? "bg-neon text-black" : "text-white/40 hover:text-white"
            )}
          >
            <Utensils size={20} />
            <span className="text-[8px] font-black uppercase tracking-tighter">Intake</span>
          </button>

          <button
            onClick={() => setActiveTab('progress')}
            className={cn(
              "flex flex-col items-center gap-1 py-5 transition-all",
              activeTab === 'progress' ? "bg-neon text-black" : "text-white/40 hover:text-white"
            )}
          >
            <TrendingUp size={20} />
            <span className="text-[8px] font-black uppercase tracking-tighter">Vector</span>
          </button>
        </div>
      </nav>
    </div>
  );
}


