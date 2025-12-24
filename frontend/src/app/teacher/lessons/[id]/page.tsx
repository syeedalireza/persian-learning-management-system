'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import styles from '../../teacher.module.css';

interface Lesson {
    id: string;
    title: string;
    type: 'video' | 'article';
    order: number;
}

interface Section {
    id: string;
    title: string;
    order: number;
    lessons: Lesson[];
}

interface Course {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    price: number;
    isPublished: boolean;
    sections: Section[];
}

export default function EditCourse() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.id as string;
    
    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'info' | 'curriculum'>('info');
    const [newSectionTitle, setNewSectionTitle] = useState('');

    useEffect(() => {
        fetchCourse();
    }, [courseId]);

    const fetchCourse = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/courses/${courseId}`);
            if (res.ok) {
                const data = await res.json();
                // Sort sections and lessons
                data.sections.sort((a: Section, b: Section) => a.order - b.order);
                data.sections.forEach((s: Section) => s.lessons.sort((a: Lesson, b: Lesson) => a.order - b.order));
                setCourse(data);
            }
        } catch (error) {
            console.error('Error fetching course:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateInfo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!course) return;

        const token = Cookies.get('access_token');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/courses/${courseId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: course.title,
                    subtitle: course.subtitle,
                    description: course.description,
                    price: Number(course.price),
                    isPublished: course.isPublished
                }),
            });

            if (res.ok) {
                alert('اطلاعات درس با موفقیت بروزرسانی شد');
            }
        } catch (error) {
            console.error('Error updating course:', error);
        }
    };

    const handleAddSection = async () => {
        if (!newSectionTitle.trim()) return;
        
        const token = Cookies.get('access_token');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/sections`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    courseId,
                    title: newSectionTitle
                }),
            });

            if (res.ok) {
                setNewSectionTitle('');
                fetchCourse();
            }
        } catch (error) {
            console.error('Error adding section:', error);
        }
    };

    const handleDeleteSection = async (sectionId: string) => {
        if (!confirm('آیا از حذف این سرفصل اطمینان دارید؟')) return;
        
        const token = Cookies.get('access_token');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/sections/${sectionId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (res.ok) {
                fetchCourse();
            }
        } catch (error) {
            console.error('Error deleting section:', error);
        }
    };

    const handleAddLesson = async (sectionId: string) => {
        const title = prompt('عنوان درس را وارد کنید:');
        if (!title) return;

        const token = Cookies.get('access_token');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/lessons`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    sectionId,
                    title,
                    type: 'video'
                }),
            });

            if (res.ok) {
                fetchCourse();
            }
        } catch (error) {
            console.error('Error adding lesson:', error);
        }
    };

    if (loading) return <p>در حال بارگذاری...</p>;
    if (!course) return <p>درس یافت نشد</p>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>مدیریت درس: {course.title}</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                     <button 
                        className={styles.button}
                        onClick={() => router.push('/teacher/lessons')}
                        style={{ backgroundColor: '#95a5a6' }}
                    >
                        بازگشت
                    </button>
                    <button 
                        className={styles.button}
                        onClick={() => setActiveTab('info')}
                        style={{ backgroundColor: activeTab === 'info' ? '#3498db' : '#bdc3c7' }}
                    >
                        اطلاعات پایه
                    </button>
                    <button 
                        className={styles.button}
                        onClick={() => setActiveTab('curriculum')}
                        style={{ backgroundColor: activeTab === 'curriculum' ? '#3498db' : '#bdc3c7' }}
                    >
                        سرفصل‌ها
                    </button>
                </div>
            </div>

            {activeTab === 'info' ? (
                <div className={styles.card}>
                    <form onSubmit={handleUpdateInfo}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>عنوان درس</label>
                            <input 
                                type="text" 
                                className={styles.input} 
                                value={course.title} 
                                onChange={e => setCourse({...course, title: e.target.value})} 
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>عنوان فرعی</label>
                            <input 
                                type="text" 
                                className={styles.input} 
                                value={course.subtitle || ''} 
                                onChange={e => setCourse({...course, subtitle: e.target.value})} 
                            />
                        </div>
                         <div className={styles.formGroup}>
                            <label className={styles.label}>قیمت (تومان)</label>
                            <input 
                                type="number" 
                                className={styles.input} 
                                value={course.price} 
                                onChange={e => setCourse({...course, price: Number(e.target.value)})} 
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>توضیحات</label>
                            <textarea 
                                className={styles.textarea} 
                                value={course.description || ''} 
                                onChange={e => setCourse({...course, description: e.target.value})} 
                            />
                        </div>
                         <div className={styles.formGroup}>
                            <label className={styles.label}>وضعیت انتشار</label>
                            <select 
                                className={styles.select}
                                value={course.isPublished ? 'true' : 'false'}
                                onChange={e => setCourse({...course, isPublished: e.target.value === 'true'})}
                            >
                                <option value="false">پیش‌نویس</option>
                                <option value="true">منتشر شده</option>
                            </select>
                        </div>
                        <button type="submit" className={styles.button}>ذخیره تغییرات</button>
                    </form>
                </div>
            ) : (
                <div>
                    <div className={styles.card} style={{ marginBottom: '20px' }}>
                        <h3>افزودن سرفصل جدید</h3>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input 
                                type="text" 
                                className={styles.input} 
                                placeholder="عنوان سرفصل..."
                                value={newSectionTitle}
                                onChange={e => setNewSectionTitle(e.target.value)}
                            />
                            <button onClick={handleAddSection} className={styles.button}>افزودن</button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {course.sections.map(section => (
                            <div key={section.id} className={styles.card}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                                    <h4 style={{ margin: 0 }}>{section.title}</h4>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button onClick={() => handleAddLesson(section.id)} style={{ padding: '5px 10px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ درس</button>
                                        <button onClick={() => handleDeleteSection(section.id)} style={{ padding: '5px 10px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>حذف سرفصل</button>
                                    </div>
                                </div>
                                
                                {section.lessons.length === 0 ? (
                                    <p style={{ color: '#7f8c8d', fontSize: '0.9rem' }}>هنوز درسی اضافه نشده است.</p>
                                ) : (
                                    <ul style={{ listStyle: 'none', padding: 0 }}>
                                        {section.lessons.map(lesson => (
                                            <li key={lesson.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', backgroundColor: '#f9f9f9', marginBottom: '5px', borderRadius: '4px' }}>
                                                <span>{lesson.title} <small style={{ color: '#999' }}>({lesson.type})</small></span>
                                                <button style={{ color: '#e74c3c', background: 'none', border: 'none', cursor: 'pointer' }}>حذف</button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

