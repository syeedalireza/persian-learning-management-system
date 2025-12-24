'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useParams } from 'next/navigation';
import styles from '../../teacher.module.css';

interface Student {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
}

interface Classroom {
    id: string;
    name: string;
    students: Student[];
}

export default function ClassDetailsPage() {
    const params = useParams();
    const [classroom, setClassroom] = useState<Classroom | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [gradeForm, setGradeForm] = useState({
        title: '',
        score: '',
        maxScore: '20',
        date: new Date().toISOString().split('T')[0],
        description: '',
    });

    useEffect(() => {
        const fetchClassroom = async () => {
            try {
                const token = Cookies.get('access_token');
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/school/classrooms/${params.id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (res.ok) {
                    const data = await res.json();
                    setClassroom(data);
                } else {
                    console.error('Failed to fetch classroom');
                }
            } catch (error) {
                console.error('Error fetching classroom:', error);
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchClassroom();
        }
    }, [params.id]);

    const handleGradeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedStudent || !classroom) return;

        try {
            const token = Cookies.get('access_token');
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/school/grades`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    studentId: selectedStudent.id,
                    classroomId: classroom.id,
                    title: gradeForm.title,
                    score: parseFloat(gradeForm.score),
                    maxScore: parseFloat(gradeForm.maxScore),
                    date: gradeForm.date,
                    description: gradeForm.description,
                }),
            });

            if (res.ok) {
                alert('نمره با موفقیت ثبت شد');
                setGradeForm({ ...gradeForm, title: '', score: '', description: '' });
                setSelectedStudent(null);
            } else {
                alert('خطا در ثبت نمره');
            }
        } catch (error) {
            console.error('Error submitting grade:', error);
            alert('خطا در ارتباط با سرور');
        }
    };

    if (loading) {
        return <p>در حال بارگذاری...</p>;
    }

    if (!classroom) {
        return <p>کلاس یافت نشد.</p>;
    }

    return (
        <div>
            <h2 style={{ marginBottom: '20px' }}>کلاس {classroom.name}</h2>
            
            <div className={styles.card} style={{ marginBottom: '20px' }}>
                <h3>لیست دانش‌آموزان</h3>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>نام</th>
                            <th>نام خانوادگی</th>
                            <th>ایمیل</th>
                            <th>عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {classroom.students && classroom.students.length > 0 ? (
                            classroom.students.map((student) => (
                                <tr key={student.id}>
                                    <td>{student.firstName}</td>
                                    <td>{student.lastName}</td>
                                    <td>{student.email}</td>
                                    <td>
                                        <button 
                                            className={styles.button}
                                            style={{ padding: '5px 10px', fontSize: '0.8rem' }}
                                            onClick={() => setSelectedStudent(student)}
                                        >
                                            ثبت نمره
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={4} style={{ textAlign: 'center' }}>دانش‌آموزی در این کلاس نیست.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {selectedStudent && (
                <div className={styles.card}>
                    <h3>ثبت نمره برای {selectedStudent.firstName} {selectedStudent.lastName}</h3>
                    <form onSubmit={handleGradeSubmit}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>عنوان ارزشیابی</label>
                            <input 
                                type="text" 
                                className={styles.input} 
                                value={gradeForm.title}
                                onChange={(e) => setGradeForm({...gradeForm, title: e.target.value})}
                                required
                                placeholder="مثال: کوییز ۱"
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '20px' }}>
                            <div className={styles.formGroup} style={{ flex: 1 }}>
                                <label className={styles.label}>نمره</label>
                                <input 
                                    type="number" 
                                    step="0.01"
                                    className={styles.input} 
                                    value={gradeForm.score}
                                    onChange={(e) => setGradeForm({...gradeForm, score: e.target.value})}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup} style={{ flex: 1 }}>
                                <label className={styles.label}>از نمره</label>
                                <input 
                                    type="number" 
                                    step="0.01"
                                    className={styles.input} 
                                    value={gradeForm.maxScore}
                                    onChange={(e) => setGradeForm({...gradeForm, maxScore: e.target.value})}
                                    required
                                />
                            </div>
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>تاریخ</label>
                            <input 
                                type="date" 
                                className={styles.input} 
                                value={gradeForm.date}
                                onChange={(e) => setGradeForm({...gradeForm, date: e.target.value})}
                                required
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>توضیحات</label>
                            <textarea 
                                className={styles.textarea} 
                                value={gradeForm.description}
                                onChange={(e) => setGradeForm({...gradeForm, description: e.target.value})}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button type="submit" className={styles.button}>ثبت</button>
                            <button 
                                type="button" 
                                className={styles.button} 
                                style={{ backgroundColor: '#95a5a6' }}
                                onClick={() => setSelectedStudent(null)}
                            >
                                انصراف
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

