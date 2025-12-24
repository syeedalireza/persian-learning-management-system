"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../utils/api';

interface Course {
    id: string;
    title: string;
    description: string;
    price: number;
    thumbnailUrl: string;
    instructor: {
        firstName: string;
        lastName: string;
    };
    category: {
        name: string;
    };
}

export default function FeaturedCourses() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch courses (ideally we would have a featured endpoint or sort param)
        // For now we just take the first 4
        api.get('/courses')
            .then((res) => {
                // Assuming res.data is an array. If wrapped, adjust.
                if (Array.isArray(res.data)) {
                    setCourses(res.data.slice(0, 4));
                }
            })
            .catch((err) => console.error("Failed to fetch courses", err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <div className="text-center section">در حال بارگذاری درس‌ها...</div>;
    }

    if (courses.length === 0) {
        return null; // Don't show section if no courses
    }

    return (
        <section className="section" style={{ background: 'var(--background)' }}>
            <div className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>درس‌های ویژه</h2>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>محبوب‌ترین درس‌های ما را کاوش کنید</p>
                    </div>
                    <Link href="/lessons" className="btn btn-outline">
                        مشاهده همه درس‌ها
                    </Link>
                </div>

                <div className="grid grid-cols-1 grid-cols-2 grid-cols-4">
                    {courses.map((course) => (
                        <div key={course.id} className="card">
                            <div style={{ height: '160px', background: '#e2e8f0', position: 'relative' }}>
                                {course.thumbnailUrl ? (
                                    <img 
                                        src={course.thumbnailUrl} 
                                        alt={course.title} 
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                    />
                                ) : (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8' }}>
                                        بدون تصویر
                                    </div>
                                )}
                                <div style={{ 
                                    position: 'absolute', 
                                    top: '1rem', 
                                    right: '1rem', 
                                    background: 'rgba(255,255,255,0.9)', 
                                    padding: '0.25rem 0.5rem', 
                                    borderRadius: '0.25rem',
                                    fontSize: '0.75rem',
                                    fontWeight: 'bold',
                                    color: 'var(--primary)'
                                }}>
                                    {course.category?.name || 'عمومی'}
                                </div>
                            </div>
                            
                            <div style={{ padding: '1.5rem' }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: '0 0 0.5rem', minHeight: '3.3rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {course.title}
                                </h3>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                                    <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                        {course.instructor?.firstName?.[0] || 'م'}
                                    </div>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                        {course.instructor ? `${course.instructor.firstName} ${course.instructor.lastName}` : 'مدرس'}
                                    </span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                        {course.price > 0 ? `${course.price.toLocaleString('fa-IR')} تومان` : 'رایگان'}
                                    </span>
                                    <Link href={`/lessons/${course.id}`} style={{ color: 'var(--primary)', fontWeight: 500, fontSize: '0.875rem' }}>
                                        جزئیات ←
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
