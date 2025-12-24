'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Cookies from 'js-cookie';
import styles from '../teacher.module.css';

interface Course {
  id: string;
  title: string;
  price: number;
  isPublished: boolean;
  category: {
    name: string;
  };
}

export default function InstructorCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = Cookies.get('access_token');
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/courses/my-courses`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          setCourses(data);
        } else {
          console.error('Failed to fetch courses');
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>درس‌های من</h2>
        <Link 
            href="/teacher/lessons/create" 
            style={{ 
                backgroundColor: '#3498db', 
                color: 'white', 
                padding: '10px 20px', 
                borderRadius: '5px', 
                textDecoration: 'none' 
            }}
        >
          ایجاد درس جدید
        </Link>
      </div>

      {loading ? (
        <p>در حال بارگذاری درس‌ها...</p>
      ) : courses.length === 0 ? (
        <p>هیچ درسی یافت نشد. اولین درس خود را ایجاد کنید!</p>
      ) : (
        <div className={styles.grid}>
          {courses.map((course) => (
            <div key={course.id} className={styles.card}>
              <div className={styles.cardTitle}>{course.category?.name || 'بدون دسته‌بندی'}</div>
              <h3>{course.title}</h3>
              <div className={styles.cardValue}>
                {new Intl.NumberFormat('fa-IR').format(course.price)} تومان
              </div>
              <div style={{ marginTop: '10px', color: course.isPublished ? 'green' : 'orange' }}>
                {course.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
              </div>
              <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                <Link href={`/teacher/lessons/${course.id}`} style={{ color: '#3498db', textDecoration: 'none' }}>ویرایش</Link>
                <button 
                    onClick={() => alert('قابلیت حذف به زودی اضافه می‌شود')}
                    style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}
                >
                    حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

