'use client';

import styles from './SchoolLanding.module.css';
import Link from 'next/link';
import { Calendar, Phone, Instagram, Send, Monitor } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../utils/api';

export default function SchoolHeader() {
  const currentDate = new Date().toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  const [settings, setSettings] = useState({
    schoolName: 'دبیرستان خاتم (ولنجک)',
    schoolDescription: 'دبیرستان دوره اول و دوم پسرانه',
    logoUrl: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/school/settings');
        if (response.data && Object.keys(response.data).length > 0) {
           setSettings(prev => ({ ...prev, ...response.data }));
        }
      } catch (error) {
        console.error('Failed to load school settings', error);
      }
    };
    fetchSettings();
  }, []);

  return (
    <header className={styles.headerContainer}>
      {/* Top Bar */}
      <div className={styles.topBar}>
        <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
          <div className={styles.topBarContent}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={14} />
                {currentDate}
              </span>
              <span style={{ height: '15px', width: '1px', background: '#e2e8f0' }}></span>
              <span style={{ color: '#2563eb', fontWeight: 500 }}>روز معلم مبارک!</span>
            </div>
            
            <div className={styles.socialIcons}>
              <a href="#" aria-label="Bale"><Send size={16} /></a>
              <a href="#" aria-label="Instagram"><Instagram size={16} /></a>
              <a href="#" aria-label="Eitaa"><Monitor size={16} /></a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <div className={styles.mainHeader}>
          <div className={styles.logoSection}>
            {/* Logo */}
            {settings.logoUrl ? (
                <img 
                  src={api.defaults.baseURL?.replace('/api', '') + settings.logoUrl} 
                  alt={settings.schoolName} 
                  className={styles.logo}
                  style={{ borderRadius: '50%', objectFit: 'cover' }}
                />
            ) : (
                <div style={{ width: '50px', height: '50px', background: '#2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                  {settings.schoolName.charAt(0)}
                </div>
            )}
            <div>
              <div className={styles.schoolName}>{settings.schoolName}</div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{settings.schoolDescription}</div>
            </div>
          </div>

          <nav>
            <ul className={styles.navMenu}>
              <li><Link href="/" className={styles.navLink}>خانه</Link></li>
              <li><Link href="/about" className={styles.navLink}>درباره ما</Link></li>
              <li><Link href="/staff" className={styles.navLink}>کادر آموزشی</Link></li>
              <li><Link href="/honors" className={styles.navLink}>افتخارات</Link></li>
              <li><Link href="/register" className={styles.navLink}>پیش‌ثبت‌نام</Link></li>
              <li><Link href="/contact" className={styles.navLink}>تماس با ما</Link></li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}

