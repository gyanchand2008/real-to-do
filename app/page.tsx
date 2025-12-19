"use client";

import React, { useState } from 'react';
import Layout from '../components/Layout';
import TaskCard from '../components/TaskCard';
import AddTaskModal from '../components/AddTaskModal';
import { useTaskManager } from '../hooks/useTaskManager';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

export default function Home() {
  const { todayTasks, addTask, toggleTask, isLoaded } = useTaskManager();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Dynamic Greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <Layout>
      <div className="p-6 pb-24 min-h-full flex flex-col">
        {/* Header */}
        <header className="mb-8 mt-2">
          <p className="text-sage-400 text-sm font-medium tracking-wide uppercase mb-1">{greeting}</p>
          <h1 className="text-4xl font-serif text-zen-black mb-2">
            {format(new Date(), 'EEEE,')}
            <span className="block text-sage-500">{format(new Date(), 'MMMM do')}</span>
          </h1>
        </header>

        {/* Focus Section? Or just list */}
        {/* User requested simple list with auto rollover. We show "Today" list */}

        <div className="flex-1">
          {!isLoaded ? (
            <div className="text-center text-sage-300 mt-10">Loading your flow...</div>
          ) : todayTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <div className="w-16 h-16 bg-sage-100 rounded-full flex items-center justify-center mb-4">
                <Plus size={32} className="text-sage-300" />
              </div>
              <p className="text-sage-400 font-medium">Your day is open.</p>
              <button onClick={() => setIsModalOpen(true)} className="text-sage-500 underline mt-2">Add a task</button>
            </div>
          ) : (
            <div className="space-y-1">
              <AnimatePresence>
                {todayTasks.map(task => (
                  <TaskCard key={task.id} task={task} onToggle={toggleTask} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Floating Action Button */}
        <div className="fixed bottom-24 right-6">
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-14 h-14 bg-zen-black text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-300"
          >
            <Plus size={28} />
          </button>
        </div>

        <AddTaskModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAdd={addTask}
        />
      </div>
    </Layout>
  );
}
