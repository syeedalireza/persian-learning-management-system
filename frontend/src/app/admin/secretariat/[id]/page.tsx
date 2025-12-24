'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from '../../admin.module.css';
import api from '../../../../utils/api';

export default function LetterDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [letter, setLetter] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLetter();
    }, [params.id]);

    const fetchLetter = async () => {
        try {
            const response = await api.get(`/secretariat/${params.id}`);
            setLetter(response.data);
        } catch (error) {
            console.error('Error fetching letter:', error);
            alert('نامه یافت نشد');
            router.push('/admin/secretariat');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('آیا از حذف این نامه اطمینان دارید؟')) return;
        
        try {
            await api.delete(`/secretariat/${params.id}`);
            router.push('/admin/secretariat');
        } catch (error) {
            console.error('Error deleting letter:', error);
            alert('خطا در حذف نامه');
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <p className={styles.container}>در حال بارگذاری...</p>;
    if (!letter) return null;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.pageTitle}>جزئیات نامه: {letter.letterNumber}</h1>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handlePrint} className={styles.button} style={{ backgroundColor: '#4b5563', color: 'white' }}>
                        چاپ
                    </button>
                    <button onClick={handleDelete} className={`${styles.button} ${styles.buttonDanger}`}>
                        حذف
                    </button>
                    <Link href="/admin/secretariat">
                        <button className={styles.button} style={{ backgroundColor: '#9ca3af', color: 'white' }}>بازگشت</button>
                    </Link>
                </div>
            </div>

            <div className={styles.card}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                    <div>
                        <strong className={styles.label}>موضوع:</strong>
                        <p style={{ fontSize: '1.1rem' }}>{letter.subject}</p>
                    </div>
                    <div>
                        <strong className={styles.label}>تاریخ ثبت:</strong>
                        <p dir="ltr" style={{ textAlign: 'right' }}>{new Date(letter.createdAt).toLocaleString('fa-IR')}</p>
                    </div>
                    <div>
                        <strong className={styles.label}>نوع نامه:</strong>
                        <p>{letter.type === 'INCOMING' ? 'وارده' : letter.type === 'OUTGOING' ? 'صادره' : 'داخلی'}</p>
                    </div>
                    <div>
                        <strong className={styles.label}>اولویت:</strong>
                        <p>{letter.priority === 'URGENT' ? 'فوری' : letter.priority === 'IMMEDIATE' ? 'آنی' : 'عادی'}</p>
                    </div>
                    {letter.type === 'INCOMING' && (
                        <div>
                            <strong className={styles.label}>فرستنده:</strong>
                            <p>{letter.senderName}</p>
                        </div>
                    )}
                    {letter.type === 'OUTGOING' && (
                        <div>
                            <strong className={styles.label}>گیرنده:</strong>
                            <p>{letter.recipientName}</p>
                        </div>
                    )}
                    <div>
                        <strong className={styles.label}>وضعیت:</strong>
                        <span className={styles.badge} style={{ marginTop: '5px', display: 'inline-block' }}>{letter.status}</span>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
                    <strong className={styles.label} style={{ marginBottom: '15px' }}>متن نامه:</strong>
                    <div style={{ 
                        backgroundColor: '#f9fafb', 
                        padding: '20px', 
                        borderRadius: '8px', 
                        whiteSpace: 'pre-wrap', 
                        lineHeight: '1.8',
                        minHeight: '200px',
                        border: '1px solid #e5e7eb'
                    }}>
                        {letter.body || '(بدون متن)'}
                    </div>
                </div>
            </div>
        </div>
    );
}

