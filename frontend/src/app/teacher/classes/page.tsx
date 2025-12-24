'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import Link from 'next/link';
import styles from '../teacher.module.css';

export default function ClassesPage() {
    const [classes, setClasses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const token = Cookies.get('access_token');
                // Fetch schedules to find which classes the teacher has
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/school/schedules`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (res.ok) {
                    const schedules = await res.json();
                    // Extract unique classrooms
                    const uniqueClasses = new Map();
                    schedules.forEach((s: any) => {
                        if (s.classroom && !uniqueClasses.has(s.classroom.id)) {
                            uniqueClasses.set(s.classroom.id, s.classroom);
                        }
                    });
                    setClasses(Array.from(uniqueClasses.values()));
                } else {
                    console.error('Failed to fetch classes');
                }
            } catch (error) {
                console.error('Error fetching classes:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchClasses();
    }, []);

    if (loading) {
        return <p>در حال بارگذاری...</p>;
    }

    return (
        <div>
            <h2 style={{ marginBottom: '20px' }}>کلاس‌های من</h2>
            <div className={styles.grid}>
                {classes.length === 0 ? (
                    <p>هیچ کلاسی یافت نشد.</p>
                ) : (
                    classes.map((cls) => (
                        <div key={cls.id} className={styles.card}>
                            <div className={styles.cardTitle}>کلاس</div>
                            <div className={styles.cardValue} style={{ fontSize: '1.5rem' }}>{cls.name}</div>
                            <div style={{ marginTop: '15px' }}>
                                <Link href={`/teacher/classes/${cls.id}`} className={styles.button} style={{ display: 'inline-block', textDecoration: 'none', fontSize: '0.9rem' }}>
                                    لیست دانش‌آموزان
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

