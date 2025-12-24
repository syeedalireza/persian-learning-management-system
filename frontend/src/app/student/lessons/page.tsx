'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';

export default function MyCoursesPage() {
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/courses/my-courses')
            .then((res) => {
                // If the response is array of enrollments (has .course property)
                setEnrollments(res.data);
            })
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h1>My Lessons</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                {enrollments.length === 0 && <p>You are not enrolled in any lessons.</p>}
                {enrollments.map((item: any) => {
                     // Check if item is Enrollment (has course) or Course directly (if instructor)
                     const course = item.course || item;
                     const progress = item.progress || 0;
                     
                     return (
                        <div key={item.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem' }}>
                            {course.thumbnailUrl && <img src={course.thumbnailUrl} alt={course.title} style={{ width: '100%', height: '150px', objectFit: 'cover' }} />}
                            <h3>{course.title}</h3>
                            <p>{course.description?.substring(0, 100)}...</p>
                            <div style={{ marginTop: '0.5rem', background: '#eee', height: '10px', borderRadius: '5px' }}>
                                <div style={{ width: `${progress}%`, background: 'green', height: '100%', borderRadius: '5px' }}></div>
                            </div>
                            <small>{progress}% Completed</small>
                            <br />
                            <button style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}>Continue Learning</button>
                        </div>
                     );
                })}
            </div>
        </div>
    );
}

