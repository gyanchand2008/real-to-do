"use client";

import React from 'react';
import { Check, Clock, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export interface Task {
    id: string;
    title: string;
    completed: boolean;
    type: string;
    date: string; // ISO Date
    time?: string;
    isFocus?: boolean;
}

interface TaskCardProps {
    task: Task;
    onToggle: (id: string) => void;
}

const typeColors: Record<string, string> = {
    'Work': 'bg-blue-100 text-blue-700',
    'Payment Payable': 'bg-red-100 text-red-700',
    'Payment Receivable': 'bg-green-100 text-green-700',
    'Birthday': 'bg-pink-100 text-pink-700',
    'Shopping': 'bg-yellow-100 text-yellow-700',
    'Other': 'bg-gray-100 text-gray-700',
};

export default function TaskCard({ task, onToggle }: TaskCardProps) {
    const getTypeColorClass = (type: string) => {
        return typeColors[type] || typeColors['Other'];
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileTap={{ scale: 0.98 }}
            className={`relative group p-4 rounded-2xl transition-all duration-300 ${task.completed ? 'bg-cream-100/50' : 'bg-white shadow-sm hover:shadow-md'} border border-sage-100 mb-3`}
        >
            <div className="flex items-start gap-4">
                {/* Checkbox */}
                <button
                    onClick={() => onToggle(task.id)}
                    className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-300 mt-1
            ${task.completed ? 'bg-sage-500 border-sage-500' : 'border-sage-300 hover:border-sage-400'}`}
                >
                    {task.completed && <Check size={14} className="text-white" />}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <h3 className={`font-medium text-lg leading-snug transition-all duration-300 ${task.completed ? 'text-sage-300 line-through decoration-sage-300' : 'text-zen-black'}`}>
                            {task.title}
                        </h3>
                        {task.isFocus && !task.completed && (
                            <span className="shrink-0 text-[10px] font-bold tracking-wider text-sage-600 bg-sage-100 px-2 py-0.5 rounded-full uppercase ml-2">
                                Focus
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${typeColors[task.type] || 'bg-sage-100 text-sage-800'}`}>
                            {task.type}
                        </span>
                        {task.time && (
                            <div className="flex items-center text-xs text-sage-400">
                                <Clock size={12} className="mr-1" />
                                {task.time}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
