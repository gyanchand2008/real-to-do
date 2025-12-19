"use client";

import React, { useState } from 'react';
import Layout from '@/components/Layout';
import TaskCard from '@/components/TaskCard';
import { useTaskManager } from '@/hooks/useTaskManager';
import {
    format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
    eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, parseISO
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function Calendar() {
    const { tasks, toggleTask } = useTaskManager();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Calendar Logic
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    // Get tasks for selected date
    const selectedTasks = tasks.filter(task => isSameDay(parseISO(task.date), selectedDate));

    // Check if a date has tasks (for dots)
    const hasTasks = (date: Date) => {
        return tasks.some(task => isSameDay(parseISO(task.date), date) && !task.completed);
    };

    return (
        <Layout>
            <div className="p-6 pb-24 min-h-full flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-serif text-zen-black">
                        {format(currentMonth, 'MMMM yyyy')}
                    </h1>
                    <div className="flex gap-2">
                        <button onClick={prevMonth} className="p-2 hover:bg-sage-100 rounded-full text-sage-500">
                            <ChevronLeft size={20} />
                        </button>
                        <button onClick={nextMonth} className="p-2 hover:bg-sage-100 rounded-full text-sage-500">
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Calendar Grid */}
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-sage-100 mb-6">
                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 mb-2 text-center">
                        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => (
                            <div key={day} className="text-xs font-bold text-sage-300 py-1">{day}</div>
                        ))}
                    </div>

                    {/* Days */}
                    <div className="grid grid-cols-7 gap-y-2">
                        {calendarDays.map((day, dayIdx) => {
                            const isSelected = isSameDay(day, selectedDate);
                            const isCurrentMonth = isSameMonth(day, monthStart);
                            const hasActiveTasks = hasTasks(day);

                            return (
                                <div key={day.toString()} className="flex justify-center">
                                    <button
                                        onClick={() => {
                                            setSelectedDate(day);
                                            // If clicking a date in another month, switch to that month? Optional.
                                            if (!isCurrentMonth) setCurrentMonth(day);
                                        }}
                                        className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm relative transition-all
                      ${isSelected ? 'bg-sage-500 text-white shadow-md shadow-sage-200' : ''}
                      ${!isSelected && isCurrentMonth ? 'text-zen-black hover:bg-sage-50' : ''}
                      ${!isSelected && !isCurrentMonth ? 'text-sage-200' : ''}
                    `}
                                    >
                                        {format(day, 'd')}
                                        {hasActiveTasks && !isSelected && (
                                            <span className="absolute bottom-1 w-1 h-1 bg-sage-400 rounded-full"></span>
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Selected Date Tasks */}
                <div className="flex-1">
                    <h2 className="text-sm font-bold text-sage-400 uppercase tracking-wider mb-4">
                        {isSameDay(selectedDate, new Date()) ? 'Today' : format(selectedDate, 'EEEE, MMM do')}
                    </h2>

                    {selectedTasks.length === 0 ? (
                        <div className="text-center py-8 text-sage-300 text-sm italic">
                            No tasks for this day.
                        </div>
                    ) : (
                        <div className="space-y-1">
                            <AnimatePresence>
                                {selectedTasks.map(task => (
                                    <TaskCard key={task.id} task={task} onToggle={toggleTask} />
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
