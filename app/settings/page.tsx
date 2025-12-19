"use client";

import React, { useState } from 'react';
import Layout from "@/components/Layout";
import { useTaskManager } from '@/hooks/useTaskManager';
import { Trash2, Plus, Info } from 'lucide-react';

export default function Settings() {
    const { categories, addCategory, deleteCategory, clearAllData } = useTaskManager();
    const [newCat, setNewCat] = useState('');

    const handleAddCat = (e: React.FormEvent) => {
        e.preventDefault();
        if (newCat.trim()) {
            addCategory(newCat.trim());
            setNewCat('');
        }
    };

    return (
        <Layout>
            <div className="p-6">
                <h1 className="text-2xl font-serif text-zen-black mb-6">Settings</h1>

                <div className="space-y-6">
                    {/* Categories Management */}
                    <div>
                        <h3 className="font-bold text-sage-500 text-sm uppercase mb-3">Categories</h3>
                        <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-4">
                            <div className="flex flex-wrap gap-2 mb-4">
                                {categories.map(cat => (
                                    <div key={cat} className="flex items-center gap-1 bg-sage-50 text-sage-700 px-3 py-1.5 rounded-full text-xs font-medium">
                                        {cat}
                                        <button onClick={() => deleteCategory(cat)} className="hover:text-red-500 ml-1"><Trash2 size={12} /></button>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleAddCat} className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Add Category..."
                                    value={newCat}
                                    onChange={e => setNewCat(e.target.value)}
                                    className="flex-1 bg-sage-50 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-sage-300"
                                />
                                <button type="submit" className="bg-sage-500 text-white p-2 rounded-lg hover:bg-sage-600"><Plus size={18} /></button>
                            </form>
                        </div>
                    </div>

                    {/* Data Management */}
                    <div>
                        <h3 className="font-bold text-sage-500 text-sm uppercase mb-3">Data</h3>
                        <div className="bg-white rounded-2xl shadow-sm border border-sage-100 p-4">
                            <button
                                onClick={clearAllData}
                                className="w-full flex items-center justify-center gap-2 text-red-600 bg-red-50 hover:bg-red-100 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                <Trash2 size={16} />
                                Clear All Data
                            </button>
                            <p className="text-xs text-sage-300 mt-2 text-center">Caution: This cannot be undone.</p>
                        </div>
                    </div>

                    {/* About */}
                    <div className="text-center pt-8">
                        <p className="text-sage-400 text-sm">Real To Do v1.1.0</p>
                        <p className="text-sage-300 text-xs mt-1">Stay Flowy</p>
                    </div>
                </div>
            </div>
        </Layout>
    )
}
