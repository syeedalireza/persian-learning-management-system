'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import styles from '../teacher.module.css';

enum DayOfWeek {
    SATURDAY = 'SATURDAY',
    SUNDAY = 'SUNDAY',
    MONDAY = 'MONDAY',
    TUESDAY = 'TUESDAY',
    WEDNESDAY = 'WEDNESDAY',
    THURSDAY = 'THURSDAY',
    FRIDAY = 'FRIDAY',
}

const dayMapping: Record<string, string> = {
    SATURDAY: 'شنبه',
    SUNDAY: 'یکشنبه',
    MONDAY: 'دوشنبه',
    TUESDAY: 'سه‌شنبه',
    WEDNESDAY: 'چهارشنبه',
    THURSDAY: 'پنج‌شنبه',
    FRIDAY: 'جمعه',
};

const daysOrder = [
    DayOfWeek.SATURDAY,
    DayOfWeek.SUNDAY,
    DayOfWeek.MONDAY,
    DayOfWeek.TUESDAY,
    DayOfWeek.WEDNESDAY,
    DayOfWeek.THURSDAY,
    DayOfWeek.FRIDAY,
];

export default function SchedulePage() {
    const [schedules, setSchedules] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const token = Cookies.get('access_token');
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/school/schedules`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (res.ok) {
                    const data = await res.json();
                    setSchedules(data);
                } else {
                    console.error('Failed to fetch schedules');
                }
            } catch (error) {
                console.error('Error fetching schedules:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSchedules();
    }, []);

    if (loading) {
        return <p>در حال بارگذاری...</p>;
    }

    return (
        <div>
            <h2 style={{ marginBottom: '20px' }}>برنامه هفتگی</h2>
            <div className={styles.card}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>روز هفته</th>
                            <th>ساعت</th>
                            <th>کلاس</th>
                            <th>درس</th>
                        </tr>
                    </thead>
                    <tbody>
                        {daysOrder.map((day) => {
                            const daySchedules = schedules.filter(s => s.dayOfWeek === day);
                            if (daySchedules.length === 0) {
                                return (
                                    <tr key={day}>
                                        <td>{dayMapping[day]}</td>
                                        <td colSpan={3} style={{ textAlign: 'center', color: '#999' }}>-- خالی --</td>
                                    </tr>
                                );
                            }
                            return daySchedules.map((schedule, index) => (
                                <tr key={schedule.id}>
                                    {index === 0 && <td rowSpan={daySchedules.length} style={{ verticalAlign: 'top' }}>{dayMapping[day]}</td>}
                                    <td>{schedule.startTime.slice(0, 5)} - {schedule.endTime.slice(0, 5)}</td>
                                    <td>{schedule.classroom?.name}</td>
                                    <td>{schedule.subject || schedule.course?.title || '---'}</td>
                                </tr>
                            ));
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

