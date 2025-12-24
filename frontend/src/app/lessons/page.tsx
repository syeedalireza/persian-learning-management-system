'use client';

import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useRouter } from 'next/navigation';

export default function CoursesPage() {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        api.get('/courses')
            .then((res) => setCourses(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    const handleEnroll = async (courseId: string) => {
        try {
            await api.post(`/courses/${courseId}/enroll`);
            alert('Enrolled successfully!');
            router.push('/student/lessons');
        } catch (err: any) {
            if (err.response?.status === 401) {
                router.push('/login');
            } else {
                alert('Failed to enroll: ' + (err.response?.data?.message || err.message));
            }
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ padding: '2rem' }}>
            <h1>Available Lessons</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                {courses.map((course: any) => (
                    <div key={course.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem' }}>
                        {course.thumbnailUrl && <img src={course.thumbnailUrl} alt={course.title} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />}
                        <h3>{course.title}</h3>
                        <p>{course.description?.substring(0, 100)}...</p>
                        <p>Price: {course.price > 0 ? `$${course.price}` : 'Free'}</p>
                        <button 
                            onClick={() => handleEnroll(course.id)}
                            style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer', background: 'blue', color: 'white', border: 'none', borderRadius: '4px' }}
                        >
                            Enroll Now
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

