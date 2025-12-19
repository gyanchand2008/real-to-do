"use client";

import React, { useState } from 'react';
import { X, Calendar, Clock, Repeat } from 'lucide-react';
import { useTaskManager, Frequency } from '../hooks/useTaskManager';
import { Task } from './TaskCard';

interface AddTaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (title: string, type: Task['type'], date: string, time: string, frequency: Frequency) => void;
}

const FREQUENCIES: Frequency[] = ['Once', 'Daily', 'Weekly', 'Monthly', 'Every 3 Months', 'Every 6 Months', 'Yearly'];

export default function AddTaskModal({ isOpen, onClose, onAdd }: AddTaskModalProps) {
    const { categories } = useTaskManager();
    const [title, setTitle] = useState('');
    const [type, setType] = useState<string>('Work');

    // Set default type to first category available if 'Work' was deleted? 
    // Easier just to default to 'Other' or the first one.
    // For now let's trust state initialization.
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [time, setTime] = useState('');
    const [frequency, setFrequency] = useState<Frequency>('Once');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        onAdd(title, type, date, time, frequency);
        // Reset
        setTitle('');
        setType('Work');
        setFrequency('Once');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
            <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-serif text-zen-black">New Quest</h2>
                        <button onClick={onClose} className="p-2 hover:bg-sage-50 rounded-full text-sage-400"><X size={20} /></button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Title */}
                        <div>
                            <input
                                type="text"
                                placeholder="What needs to be done?"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full text-lg border-b-2 border-sage-100 focus:border-sage-400 outline-none py-2 bg-transparent placeholder:text-sage-200"
                                autoFocus
                            />
                        </div>

                        {/* Type Selection */}
                        <div className="flex flex-wrap gap-2">
                            {categories.map(t => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => setType(t)}
                                    className={`text-xs px-3 py-1.5 rounded-full transition-colors ${type === t ? 'bg-sage-500 text-white' : 'bg-sage-50 text-sage-600 hover:bg-sage-100'}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        {/* Date Picking */}
                        <div className="flex gap-4">
                            <div className="flex-1 space-y-1">
                                <label className="text-xs font-bold text-sage-400 uppercase flex items-center gap-1"><Calendar size={12} /> Date</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full bg-sage-50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-sage-300"
                                />
                            </div>
                            <div className="flex-1 space-y-1">
                                <label className="text-xs font-bold text-sage-400 uppercase flex items-center gap-1"><Clock size={12} /> Time</label>
                                <input
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="w-full bg-sage-50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-sage-300"
                                />
                            </div>
                        </div>

                        {/* Frequency */}
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-sage-400 uppercase flex items-center gap-1"><Repeat size={12} /> Repeat</label>
                            <select
                                value={frequency}
                                onChange={(e) => setFrequency(e.target.value as Frequency)}
                                className="w-full bg-sage-50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-sage-300 text-zen-black"
                            >
                                {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </div>

                        {/* Actions */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                className="w-full py-3 bg-sage-500 hover:bg-sage-600 active:scale-95 text-white rounded-xl font-medium shadow-lg shadow-sage-200 transition-all"
                            >
                                Add Task
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    );
}
