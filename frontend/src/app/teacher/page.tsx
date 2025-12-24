'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import styles from './teacher.module.css';

interface TeacherDashboardData {
  rightNow: {
    id: string;
    className: string;
    subject: string;
    startTime: string;
    endTime: string;
    virtualLink?: string;
  } | null;
  nextClass: {
    className: string;
    subject: string;
    startTime: string;
  } | null;
  tasks: {
    ungradedAssignments: number;
    upcomingExams: number;
    gradingDeadlines: number;
  };
  myClasses: {
    id: string;
    title: string;
    classroom: string;
    grade: string;
  }[];
  atRiskStudents: any[];
}

export default function TeacherDashboard() {
  const [data, setData] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDisciplineModal, setShowDisciplineModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = Cookies.get('access_token');
        if (!token) {
            router.push('/login');
            return;
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/dashboard/teacher`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.status === 401 || res.status === 403) {
            Cookies.remove('access_token');
            router.push('/login');
            return;
        }
        if (res.ok) {
          const result = await res.json();
          setData(result);
        } else {
          console.error('Failed to fetch dashboard data');
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) return <div className={styles.loading}>در حال بارگذاری میز کار...</div>;
  if (!data) return <div>خطا در دریافت اطلاعات</div>;

  return (
    <div>
      <h2 className={styles.sectionTitle}>میز کار اجرایی</h2>
      
      <div className={styles.grid}>
        {/* 1. Right Now Widget */}
        <div className={styles.rightNowWidget}>
          {data.rightNow ? (
            <>
              <div>
                <div className={styles.rightNowHeader}>
                  <span className={styles.rightNowTime}>کلاسِ همین الان | {data.rightNow.startTime} تا {data.rightNow.endTime}</span>
                </div>
                <div className={styles.rightNowTitle}>{data.rightNow.subject}</div>
                <div className={styles.rightNowDetails}>{data.rightNow.className}</div>
              </div>
              
              <div className={styles.rightNowActions}>
                <Link href={`/teacher/classes/${data.rightNow.id}/attendance`} className={`${styles.actionButton} ${styles.attendanceBtn}`}>
                   <span>📋</span> حضور و غیاب سریع
                </Link>
                {data.rightNow.virtualLink && (
                  <a href={data.rightNow.virtualLink} target="_blank" rel="noreferrer" className={`${styles.actionButton} ${styles.virtualBtn}`}>
                    <span>💻</span> ورود به کلاس مجازی
                  </a>
                )}
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
              <h3>در حال حاضر کلاسی ندارید</h3>
              {data.nextClass && (
                <p style={{ marginTop: '10px', opacity: 0.9 }}>
                  کلاس بعدی: {data.nextClass.subject} ({data.nextClass.className}) ساعت {data.nextClass.startTime}
                </p>
              )}
            </div>
          )}
        </div>

        {/* 2. Tasks (To-Do) */}
        <div className={styles.tasksWidget}>
          <h3 style={{ marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>کارتابل وظایف</h3>
          
          <div className={styles.taskItem}>
            <span>تکالیف تصحیح نشده</span>
            <span className={styles.taskCount}>{data.tasks.ungradedAssignments}</span>
          </div>
          <div className={styles.taskItem}>
            <span>ثبت نمرات مستمر (مهلت نزدیک)</span>
            <span className={styles.taskCount} style={{ background: '#f39c12' }}>{data.tasks.gradingDeadlines}</span>
          </div>
          <div className={styles.taskItem}>
            <span>آزمون‌های پیش‌رو</span>
            <span className={styles.taskCount} style={{ background: '#3498db' }}>{data.tasks.upcomingExams}</span>
          </div>
        </div>
      </div>

      {/* 3. My Classes (Class Tools) */}
      <h3 className={styles.sectionTitle}>کلاس‌های من</h3>
      <div className={styles.classesGrid}>
        {data.myClasses.map((cls) => (
          <div key={cls.id} className={styles.classCard}>
            <div className={styles.className}>{cls.title}</div>
            <div className={styles.classSub}>{cls.classroom} - {cls.grade}</div>
            <div className={styles.cardActions}>
                <Link href={`/teacher/classes/${cls.id}`} className={styles.iconBtn} title="دفتر نمره">
                   📊 مدیریت و نمرات
                </Link>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Bottom Row: Discipline & At Risk */}
      <div className={styles.grid} style={{ marginTop: '20px' }}>
          <div className={styles.bottomRow}>
             <div className={styles.panel}>
                 <h3>⚠️ دانش‌آموزان در معرض خطر</h3>
                 {data.atRiskStudents.length === 0 ? (
                     <p style={{ color: '#7f8c8d', marginTop: '10px' }}>موردی یافت نشد. همه چیز خوب است!</p>
                 ) : (
                     <ul>
                         {data.atRiskStudents.map((s, i) => (
                             <li key={i}>{s.name} - {s.reason}</li>
                         ))}
                     </ul>
                 )}
             </div>
             
             <div className={styles.panel}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>🚫 گزارش سریع انضباطی</h3>
                    <button 
                        className={styles.button} 
                        style={{ padding: '5px 10px', fontSize: '0.9rem' }}
                        onClick={() => setShowDisciplineModal(true)}
                    >
                        + ثبت گزارش
                    </button>
                 </div>
                 <p style={{ color: '#7f8c8d', marginTop: '10px', fontSize: '0.9rem' }}>
                     برای ثبت سریع موارد انضباطی (تاخیر، خوابیدن در کلاس و ...) از دکمه بالا استفاده کنید.
                 </p>
             </div>
          </div>
      </div>

      {/* Quick Discipline Modal */}
      {showDisciplineModal && (
        <div className={styles.modalOverlay} onClick={() => setShowDisciplineModal(false)}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <h3>ثبت مورد انضباطی</h3>
                    <button className={styles.closeBtn} onClick={() => setShowDisciplineModal(false)}>&times;</button>
                </div>
                <div className={styles.formGroup}>
                    <label className={styles.label}>نام دانش‌آموز (جستجو)</label>
                    <input type="text" className={styles.input} placeholder="مثلاً: علی رضایی" />
                </div>
                <div className={styles.formGroup}>
                    <label className={styles.label}>نوع مورد</label>
                    <select className={styles.select}>
                        <option value="delay">تاخیر در ورود</option>
                        <option value="homework">عدم انجام تکلیف</option>
                        <option value="behavior">رفتار نامناسب</option>
                        <option value="sleeping">خوابیدن در کلاس</option>
                    </select>
                </div>
                <div className={styles.formGroup}>
                    <label className={styles.label}>توضیحات</label>
                    <textarea className={styles.textarea} placeholder="توضیحات تکمیلی..."></textarea>
                </div>
                <button className={styles.button} onClick={() => {
                    alert('گزارش ثبت شد (نمایشی)');
                    setShowDisciplineModal(false);
                }}>ثبت گزارش</button>
            </div>
        </div>
      )}

    </div>
  );
}
