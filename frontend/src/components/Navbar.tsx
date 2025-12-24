"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

export default function Navbar() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [role, setRole] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const token = Cookies.get('token');
        if (token) {
            setIsLoggedIn(true);
        }
    }, []);

    const handleLogout = () => {
        Cookies.remove('token');
        setIsLoggedIn(false);
        router.push('/');
        router.refresh();
    };

    return (
        <nav style={{ 
            borderBottom: '1px solid var(--border)', 
            background: 'var(--surface)', 
            position: 'sticky', 
            top: 0, 
            zIndex: 100 
        }}>
            <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '4rem' }}>
                <Link href="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', textDecoration: 'none' }}>
                    پلتفرم آموزشی
                </Link>

                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <Link href="/lessons" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                        درس‌ها
                    </Link>
                    <Link href="/categories" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                        دسته‌بندی‌ها
                    </Link>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    {isLoggedIn ? (
                        <>
                            <Link href="/dashboard" className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                                داشبورد
                            </Link>
                            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                                خروج
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                                ورود
                            </Link>
                            <Link href="/register" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                ثبت نام
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
