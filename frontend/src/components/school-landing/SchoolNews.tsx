"use client";

import { useState } from 'react';
import styles from './SchoolLanding.module.css';

interface NewsItem {
    title: string;
    date: string;
    summary: string;
}

interface NewsData {
    education: NewsItem[];
    cultural: NewsItem[];
    parents: NewsItem[];
}

export default function SchoolNews() {
  const [activeTab, setActiveTab] = useState<'education' | 'cultural' | 'parents'>('education');

  const newsData: NewsData = {
    education: [
      { title: "برنامه امتحانات نوبت اول اعلام شد", date: "۱۴۰۳/۱۰/۰۱", summary: "دانش‌آموزان عزیز می‌توانند برنامه امتحانی را از پنل کاربری دریافت کنند." },
      { title: "کلاس‌های فوق‌برنامه ریاضی", date: "۱۴۰۳/۰۹/۲۵", summary: "کلاس‌های آمادگی برای المپیاد ریاضی روزهای پنجشنبه برگزار می‌شود." }
    ],
    cultural: [
      { title: "گزارش تصویری اردوی کوهستان", date: "۱۴۰۳/۰۹/۲۰", summary: "اردوی تفریحی ورزشی پایه دهم در ارتفاعات توچال برگزار شد." },
      { title: "جشن ولادت حضرت علی (ع)", date: "۱۴۰۳/۰۹/۱۵", summary: "مراسم جشن با حضور اولیا و مربیان در سالن اجتماعات برگزار گردید." }
    ],
    parents: [
      { title: "جلسه عمومی انجمن اولیا و مربیان", date: "۱۴۰۳/۱۰/۰۵", summary: "حضور تمامی والدین محترم در این جلسه الزامی است." }
    ]
  };

  return (
    <section style={{ padding: '4rem 0', background: '#f8fafc' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <h2 className={styles.sectionTitle}>اخبار و رویدادها</h2>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            onClick={() => setActiveTab('education')}
            className={`btn ${activeTab === 'education' ? 'btn-primary' : 'btn-outline'}`}
            style={{ 
                backgroundColor: activeTab === 'education' ? '#2563eb' : 'transparent',
                color: activeTab === 'education' ? 'white' : '#1e293b',
                border: activeTab === 'education' ? 'none' : '1px solid #cbd5e1',
                padding: '0.5rem 1.5rem',
                borderRadius: '0.5rem',
                cursor: 'pointer'
            }}
          >
            آموزشی
          </button>
          <button 
            onClick={() => setActiveTab('cultural')}
            className={`btn ${activeTab === 'cultural' ? 'btn-primary' : 'btn-outline'}`}
            style={{ 
                backgroundColor: activeTab === 'cultural' ? '#2563eb' : 'transparent',
                color: activeTab === 'cultural' ? 'white' : '#1e293b',
                border: activeTab === 'cultural' ? 'none' : '1px solid #cbd5e1',
                padding: '0.5rem 1.5rem',
                borderRadius: '0.5rem',
                cursor: 'pointer'
            }}
          >
            پرورشی
          </button>
          <button 
            onClick={() => setActiveTab('parents')}
            className={`btn ${activeTab === 'parents' ? 'btn-primary' : 'btn-outline'}`}
            style={{ 
                backgroundColor: activeTab === 'parents' ? '#2563eb' : 'transparent',
                color: activeTab === 'parents' ? 'white' : '#1e293b',
                border: activeTab === 'parents' ? 'none' : '1px solid #cbd5e1',
                padding: '0.5rem 1.5rem',
                borderRadius: '0.5rem',
                cursor: 'pointer'
            }}
          >
            ویژه اولیا
          </button>
        </div>

        <div className={`${styles.grid} ${styles.twoColGrid}`}>
          {newsData[activeTab].map((item, idx) => (
            <div key={idx} className={styles.card} style={{ padding: '1.5rem' }}>
              <div style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.5rem' }}>{item.date}</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.75rem' }}>{item.title}</h3>
              <p style={{ color: '#64748b' }}>{item.summary}</p>
              <a href="#" style={{ display: 'inline-block', marginTop: '1rem', color: '#2563eb', fontWeight: 500, textDecoration: 'none' }}>ادامه مطلب &larr;</a>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
