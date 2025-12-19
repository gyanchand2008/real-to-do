"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, Settings, Plus } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const pathname = usePathname();

    return (
        <div className="flex flex-col h-screen max-w-md mx-auto bg-cream-50 overflow-hidden shadow-2xl">
            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
                {children}
            </main>

            {/* Bottom Navigation */}
            <nav className="h-16 bg-cream-100 border-t border-sage-200 flex justify-around items-center px-4 shrink-0 z-40">
                <NavItem href="/" icon={<Home size={24} />} active={pathname === '/'} label="Home" />
                <NavItem href="/calendar" icon={<Calendar size={24} />} active={pathname === '/calendar'} label="Calendar" />

                {/* Floating Action Button Placeholder - usually handled on page, but could be here */}

                <NavItem href="/settings" icon={<Settings size={24} />} active={pathname === '/settings'} label="Settings" />
            </nav>
        </div>
    );
}

function NavItem({ href, icon, active, label }: { href: string; icon: React.ReactNode; active: boolean; label: string }) {
    return (
        <Link href={href} className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 ${active ? 'text-sage-600 bg-sage-100' : 'text-sage-400 hover:text-sage-500'}`}>
            {icon}
            <span className="text-[10px] font-medium mt-1">{label}</span>
        </Link>
    );
}
