'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, BookOpen, Calendar, User, Bell, Menu, GraduationCap, LogOut } from 'lucide-react';
import { useState } from 'react';
import ThemeToggle from '../../components/ThemeToggle';

export default function StudentLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname();
    const isActive = (path: string) => pathname === path;

    return (
        <div className="student-layout">
            
            {/* Desktop Sidebar */}
            <aside className="desktop-sidebar">
                <div className="sidebar-header">
                    <GraduationCap size={32} color="#2563eb" />
                    <span className="logo-text">مدرسه هوشمند</span>
                </div>
                
                <nav className="sidebar-nav">
                    <SidebarLink href="/student" icon={<Home size={20} />} label="داشبورد" active={isActive('/student')} />
                    <SidebarLink href="/student/lessons" icon={<BookOpen size={20} />} label="درس‌های من" active={isActive('/student/lessons')} />
                    <SidebarLink href="/student/schedule" icon={<Calendar size={20} />} label="برنامه هفتگی" active={isActive('/student/schedule')} />
                    <SidebarLink href="/student/profile" icon={<User size={20} />} label="پروفایل" active={isActive('/student/profile')} />
                </nav>

                <div className="sidebar-footer">
                    <button className="logout-btn">
                        <LogOut size={20} />
                        <span>خروج</span>
                    </button>
                </div>
            </aside>

            <div className="main-wrapper">
                {/* Header (Visible on Mobile & Desktop, adjusted via CSS) */}
                <header className="top-header">
                    <div className="header-content">
                        <div className="user-info">
                            <div className="avatar">
                                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                            </div>
                            <div className="user-details">
                                <div className="user-name">دانش‌آموز کوشا</div>
                                <div className="user-grade">پایه دوازدهم ریاضی</div>
                            </div>
                        </div>
                        
                        <div className="header-actions">
                            <ThemeToggle />
                            <button className="icon-btn notification-btn">
                                <Bell size={24} className="text-gray-600 dark:text-gray-400" />
                                <span className="badge"></span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="content-area">
                    {children}
                </main>

                {/* Bottom Navigation (Mobile Only) */}
                <nav className="bottom-nav">
                    <BottomNavLink href="/student" icon={<Home size={24} />} label="خانه" active={isActive('/student')} />
                    <BottomNavLink href="/student/lessons" icon={<BookOpen size={24} />} label="دروس" active={isActive('/student/lessons')} />
                    <BottomNavLink href="/student/schedule" icon={<Calendar size={24} />} label="برنامه" active={isActive('/student/schedule')} />
                    <BottomNavLink href="/student/profile" icon={<User size={24} />} label="پروفایل" active={isActive('/student/profile')} />
                </nav>
            </div>

            <style jsx>{`
                .student-layout {
                    display: flex;
                    min-height: 100vh;
                    background-color: #f8fafc;
                    direction: rtl;
                }
                
                :global(.dark) .student-layout {
                    background-color: #0f172a;
                }

                /* --- Sidebar (Desktop) --- */
                .desktop-sidebar {
                    display: none; /* Hidden on mobile */
                    width: 280px;
                    background-color: white;
                    border-left: 1px solid #e2e8f0;
                    flex-direction: column;
                    padding: 1.5rem;
                    position: sticky;
                    top: 0;
                    height: 100vh;
                    z-index: 50;
                }
                
                :global(.dark) .desktop-sidebar {
                    background-color: #1e293b;
                    border-left-color: #334155;
                }

                .sidebar-header {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 2.5rem;
                    padding-right: 0.5rem;
                }

                .logo-text {
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: #0f172a;
                }
                
                :global(.dark) .logo-text {
                    color: #f1f5f9;
                }

                .sidebar-nav {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    flex: 1;
                }

                .sidebar-footer {
                    margin-top: auto;
                    border-top: 1px solid #f1f5f9;
                    padding-top: 1rem;
                }
                
                :global(.dark) .sidebar-footer {
                    border-top-color: #334155;
                }

                .logout-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    width: 100%;
                    padding: 0.75rem 1rem;
                    background: none;
                    border: none;
                    color: #ef4444;
                    cursor: pointer;
                    border-radius: 8px;
                    font-family: inherit;
                    font-size: 0.95rem;
                    transition: background 0.2s;
                }
                .logout-btn:hover {
                    background-color: #fef2f2;
                }
                
                :global(.dark) .logout-btn:hover {
                    background-color: #7f1d1d;
                }

                /* --- Main Wrapper --- */
                .main-wrapper {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    min-width: 0; /* Prevent overflow issues */
                }

                /* --- Top Header --- */
                .top-header {
                    position: sticky;
                    top: 0;
                    z-index: 40;
                    background-color: white;
                    border-bottom: 1px solid #e2e8f0;
                    padding: 1rem 1.5rem;
                    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                }
                
                :global(.dark) .top-header {
                    background-color: #1e293b;
                    border-bottom-color: #334155;
                }

                .header-content {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .user-info {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background-color: #e2e8f0;
                    overflow: hidden;
                }
                .avatar img { width: 100%; height: 100%; object-fit: cover; }

                .user-details { }
                .user-name { font-size: 0.875rem; font-weight: 600; color: #0f172a; }
                .user-grade { font-size: 0.75rem; color: #64748b; }
                
                :global(.dark) .user-name { color: #f1f5f9; }
                :global(.dark) .user-grade { color: #94a3b8; }

                .icon-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    position: relative;
                    padding: 0.25rem;
                }
                .badge {
                    position: absolute;
                    top: 2px;
                    right: 2px;
                    width: 8px;
                    height: 8px;
                    background-color: #ef4444;
                    border-radius: 50%;
                }

                /* --- Content Area --- */
                .content-area {
                    flex: 1;
                    padding: 1.5rem;
                    padding-bottom: 90px; /* Space for bottom nav on mobile */
                    width: 100%;
                    max-width: 1200px; /* Default Desktop Max Width */
                    margin: 0 auto;
                }

                /* --- Bottom Nav (Mobile) --- */
                .bottom-nav {
                    position: fixed;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    background-color: white;
                    border-top: 1px solid #e2e8f0;
                    display: flex;
                    justify-content: space-around;
                    padding: 0.75rem 0.5rem;
                    z-index: 50;
                    box-shadow: 0 -1px 3px 0 rgba(0, 0, 0, 0.05);
                }
                
                :global(.dark) .bottom-nav {
                    background-color: #1e293b;
                    border-top-color: #334155;
                }

                /* --- Responsive Breakpoints --- */
                @media (min-width: 1024px) {
                    .desktop-sidebar {
                        display: flex;
                    }
                    
                    .bottom-nav {
                        display: none;
                    }

                    .content-area {
                        padding-bottom: 2rem; /* Remove extra padding on desktop */
                        max-width: 1400px; /* Allow wider content */
                    }
                    
                    /* Optional: Hide Logo in Sidebar if desired, or keep it. I kept it. */
                }
            `}</style>
        </div>
    );
}

function SidebarLink({ href, icon, label, active }: { href: string, icon: React.ReactNode, label: string, active: boolean }) {
    return (
        <Link href={href} style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            textDecoration: 'none',
            color: active ? '#2563eb' : '#64748b',
            backgroundColor: active ? '#eff6ff' : 'transparent',
            fontWeight: active ? 600 : 500,
            transition: 'all 0.2s'
        }}>
            {icon}
            <span>{label}</span>
        </Link>
    );
}

function BottomNavLink({ href, icon, label, active }: { href: string, icon: React.ReactNode, label: string, active: boolean }) {
    return (
        <Link href={href} style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            gap: '0.25rem', 
            textDecoration: 'none',
            color: active ? '#2563eb' : '#94a3b8',
            flex: 1
        }}>
            {icon}
            <span style={{ fontSize: '0.75rem', fontWeight: active ? 600 : 400 }}>{label}</span>
        </Link>
    );
}
