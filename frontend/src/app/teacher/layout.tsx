'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import styles from './teacher.module.css';
import ThemeToggle from '../../components/ThemeToggle';

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [academicYear, setAcademicYear] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    const token = Cookies.get('access_token');
    if (!token) {
        router.push('/login');
        return;
    }

    const fetchActiveYear = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/school/academic-years/active`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setAcademicYear(data.name);
            }
        } catch (error) {
            console.error('Error fetching academic year:', error);
        }
    };
    fetchActiveYear();
  }, [router]);

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
            پنل معلم
            {academicYear && <div style={{ fontSize: '0.8rem', marginTop: '5px', opacity: 0.8 }}>سال تحصیلی: {academicYear}</div>}
        </div>
        <nav className={styles.nav}>
          <Link href="/teacher" className={styles.navLink}>
            داشبورد
          </Link>
          <Link href="/teacher/schedule" className={styles.navLink}>
            برنامه هفتگی
          </Link>
          <Link href="/teacher/classes" className={styles.navLink}>
            کلاس‌های من
          </Link>
          {/* <Link href="/teacher/lessons" className={styles.navLink}>
            درس‌های آنلاین
          </Link> */}
          <Link href="/teacher/notices" className={styles.navLink}>
            اعلانات
          </Link>
          <Link href="/" className={styles.navLink}>
            بازگشت به خانه
          </Link>
        </nav>
      </aside>
      <main className={styles.main}>
        <header className={styles.header}>
          <h1>داشبورد معلم</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <ThemeToggle />
            <div className={styles.profile}>پروفایل</div>
          </div>
        </header>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
