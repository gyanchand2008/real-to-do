"use client";

import { useState, useEffect, useCallback } from 'react';
import { Task } from '../components/TaskCard';
import { format, isBefore, startOfDay, addDays, addMonths, addYears, parseISO, isSameDay } from 'date-fns';

export type Frequency = 'Once' | 'Daily' | 'Weekly' | 'Monthly' | 'Every 3 Months' | 'Every 6 Months' | 'Yearly';

const DEFAULT_CATEGORIES = ['Work', 'Payment Payable', 'Payment Receivable', 'Birthday', 'Shopping', 'Other'];

export function useTaskManager() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
    const [isLoaded, setIsLoaded] = useState(false);
    const [permission, setPermission] = useState<NotificationPermission>('default');

    // Load from LocalStorage
    useEffect(() => {
        const savedTasks = localStorage.getItem('real-to-do-tasks');
        const savedCategories = localStorage.getItem('real-to-do-categories');

        if (savedTasks) {
            try {
                const parsedTasks: Task[] = JSON.parse(savedTasks);
                setTasks(parsedTasks);
                performRollover(parsedTasks);
            } catch (e) {
                console.error("Failed to load tasks", e);
            }
        }

        if (savedCategories) {
            try {
                setCategories(JSON.parse(savedCategories));
            } catch (e) {
                console.error("Failed to load categories", e);
            }
        }

        setIsLoaded(true);

        // Initial permission check (don't ask immediately, wait for user interaction mostly, 
        // but here we check status or ask if not denied)
        if (typeof window !== 'undefined' && 'Notification' in window) {
            setPermission(Notification.permission);
            if (Notification.permission === 'default') {
                Notification.requestPermission().then(setPermission);
            }
        }
    }, []);

    // Save to LocalStorage
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('real-to-do-tasks', JSON.stringify(tasks));
            localStorage.setItem('real-to-do-categories', JSON.stringify(categories));
        }
    }, [tasks, categories, isLoaded]);

    // Reminder Scheduler (Every 60s)
    useEffect(() => {
        if (typeof window === 'undefined' || !('Notification' in window) || permission !== 'granted') return;

        const interval = setInterval(() => {
            const now = new Date();
            const currentMapKey = format(now, 'yyyy-MM-dd HH:mm');

            tasks.forEach(task => {
                if (!task.completed && task.time) {
                    const taskKey = `${task.date} ${task.time}`;
                    if (taskKey === currentMapKey) {
                        // Basic check: triggers exactly at the minute. 
                        // Ideally we track "notified" state to avoid duplicate if re-renders happen, 
                        // but setInterval runs once per mount cycle usually safe enough for MVP.
                        new Notification(`Real To Do: ${task.type}`, {
                            body: task.title,
                            icon: '/favicon.ico'
                        });
                    }
                }
            });
        }, 60000); // Check every minute

        return () => clearInterval(interval);
    }, [tasks, permission]);


    // Rollover Logic: Move unchecked past tasks to today
    const performRollover = (currentTasks: Task[]) => {
        const today = startOfDay(new Date());
        let hasChanges = false;

        const updatedTasks = currentTasks.map(task => {
            if (!task.completed) {
                const taskDate = startOfDay(parseISO(task.date));
                if (isBefore(taskDate, today)) {
                    hasChanges = true;
                    return { ...task, date: format(today, 'yyyy-MM-dd') }; // Move to today
                }
            }
            return task;
        });

        if (hasChanges) {
            setTasks(updatedTasks);
        }
    };

    const addTask = (title: string, type: string, date: string, time?: string, frequency: Frequency = 'Once') => {
        const newTask: Task = {
            id: crypto.randomUUID(),
            title,
            completed: false,
            type: type as any,
            date,
            time,
            isFocus: false, // Default not focus
        };
        // If recurring, we might store frequency metadata, but for now we handle recurrence on completion
        // To handle recurrence properly, we should store the rule on the task
        // Let's extend the Task type locally or assume we just clone it
        // For simplicity given the requirements: "Scheduling time option... every 3 month..."
        // We will store frequency in the task object (using 'any' cast or updating type definition later)
        // Ideally we update the Type in TaskCard.
        (newTask as any).frequency = frequency;

        setTasks(prev => [...prev, newTask]);

        // If added for today and time is in future, it will be picked up by interval.
    };

    const toggleTask = (id: string) => {
        setTasks(prev => {
            const taskIndex = prev.findIndex(t => t.id === id);
            if (taskIndex === -1) return prev;

            const task = prev[taskIndex];
            const newCompleted = !task.completed;

            const updatedTasks = [...prev];
            updatedTasks[taskIndex] = { ...task, completed: newCompleted };

            // Handle Recurrence on Completion
            if (newCompleted && (task as any).frequency && (task as any).frequency !== 'Once') {
                const frequency = (task as any).frequency as Frequency;
                const baseDate = parseISO(task.date);
                let nextDate = baseDate;

                switch (frequency) {
                    case 'Daily': nextDate = addDays(baseDate, 1); break;
                    case 'Weekly': nextDate = addDays(baseDate, 7); break;
                    case 'Monthly': nextDate = addMonths(baseDate, 1); break;
                    case 'Every 3 Months': nextDate = addMonths(baseDate, 3); break;
                    case 'Every 6 Months': nextDate = addMonths(baseDate, 6); break;
                    case 'Yearly': nextDate = addYears(baseDate, 1); break;
                }

                const nextTask: Task = {
                    ...task,
                    id: crypto.randomUUID(),
                    completed: false,
                    date: format(nextDate, 'yyyy-MM-dd'),
                };
                // Insert next task immediately or wait? 
                // User requirement: "Scheduling time option...".
                // Usually we create the next instance when the current one is done.
                updatedTasks.push(nextTask);
            }

            return updatedTasks;
        });
    };

    const deleteTask = (id: string) => {
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    const toggleFocus = (id: string) => {
        setTasks(prev => prev.map(t =>
            t.id === id ? { ...t, isFocus: !t.isFocus } : { ...t, isFocus: false } // Only one focus task? Or multiple?
            // "One task is highlighted as Focus Mode" implies single.
        ));
    };

    // Category Actions
    const addCategory = (name: string) => {
        if (!categories.includes(name)) {
            setCategories(prev => [...prev, name]);
        }
    };

    const deleteCategory = (name: string) => {
        setCategories(prev => prev.filter(c => c !== name));
    };

    const clearAllData = () => {
        if (confirm('Are you sure? This will delete all tasks.')) {
            setTasks([]);
            setCategories(DEFAULT_CATEGORIES);
        }
    };

    // Getters
    const todayTasks = tasks.filter(t => isSameDay(parseISO(t.date), new Date())).sort((a, b) => {
        // Sort: Unchecked first, then Checked
        if (a.completed === b.completed) return 0;
        return a.completed ? 1 : -1;
    });

    return {
        tasks, todayTasks, categories,
        addTask, toggleTask, deleteTask, toggleFocus,
        addCategory, deleteCategory, clearAllData,
        isLoaded
    };
}
