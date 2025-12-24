"use client";

import { useState } from 'react';
import styles from './SchoolLanding.module.css';
import Link from 'next/link';
import { User, Key, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function HeroSection() {
  const [activeTab, setActiveTab] = useState<'student' | 'teacher' | 'parent'>('student');
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login for demo - in real app would call API
    if (activeTab === 'student') router.push('/student');
    else if (activeTab === 'teacher') router.push('/teacher');
    else router.push('/dashboard');
  };

  return (
    <section className={styles.heroSection} style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")' }}>
      <div className={styles.heroOverlay}></div>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem', width: '100%', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          
          <div className={styles.loginBox}>
            <div className={styles.loginTabs}>
              <div 
                className={`${styles.loginTab} ${activeTab === 'student' ? styles.loginTabActive : ''}`}
                onClick={() => setActiveTab('student')}
              >
                دانش‌آموز
              </div>
              <div 
                className={`${styles.loginTab} ${activeTab === 'teacher' ? styles.loginTabActive : ''}`}
                onClick={() => setActiveTab('teacher')}
              >
                معلم
              </div>
              <div 
                className={`${styles.loginTab} ${activeTab === 'parent' ? styles.loginTabActive : ''}`}
                onClick={() => setActiveTab('parent')}
              >
                اولیا
              </div>
            </div>

            <form onSubmit={handleLogin}>
              <div style={{ position: 'relative' }}>
                <input type="text" placeholder="نام کاربری" className={styles.loginInput} style={{ paddingLeft: '2.5rem' }} />
                <User size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: '#94a3b8' }} />
              </div>
              <div style={{ position: 'relative' }}>
                <input type="password" placeholder="رمز عبور" className={styles.loginInput} style={{ paddingLeft: '2.5rem' }} />
                <Key size={18} style={{ position: 'absolute', left: '1rem', top: '1rem', color: '#94a3b8' }} />
              </div>

              <button type="submit" className={styles.loginButton}>
                ورود به پنل کاربری
              </button>
            </form>

            <div className={styles.loginLinks}>
              <Link href="/forgot-password" style={{ textDecoration: 'none', color: '#64748b' }}>فراموشی رمز عبور؟</Link>
              <Link href="/app" style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 500 }}>دانلود اپلیکیشن</Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

