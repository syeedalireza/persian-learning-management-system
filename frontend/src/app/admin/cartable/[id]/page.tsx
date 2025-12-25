'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from '../../admin.module.css';
import api from '../../../../utils/api';

export default function LetterDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [letter, setLetter] = useState<any>(null);
    const [attachments, setAttachments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchLetter();
        fetchAttachments();
    }, [params.id]);

    const fetchLetter = async () => {
        try {
            const response = await api.get(`/secretariat/${params.id}`);
            setLetter(response.data);
        } catch (error) {
            console.error('Error fetching letter:', error);
            alert('نامه یافت نشد');
            router.push('/admin/cartable');
        } finally {
            setLoading(false);
        }
    };

    const fetchAttachments = async () => {
        try {
            const response = await api.get(`/secretariat/${params.id}/attachments`);
            setAttachments(response.data);
        } catch (error) {
            console.error('Error fetching attachments:', error);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', files[0]);

        try {
            await api.post(`/secretariat/${params.id}/attachments`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            fetchAttachments();
        } catch (error) {
            console.error('Upload failed:', error);
            alert('خطا در بارگذاری پیوست');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('آیا از حذف این نامه اطمینان دارید؟')) return;
        
        try {
            await api.delete(`/secretariat/${params.id}`);
            router.push('/admin/cartable');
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
                    <Link href="/admin/cartable">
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
                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px', marginTop: '30px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <strong className={styles.label}>پیوست‌ها:</strong>
                        <label className={styles.button} style={{ cursor: 'pointer', backgroundColor: '#3b82f6', color: 'white', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            {uploading ? 'در حال آپلود...' : 'افزودن پیوست'}
                            <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} disabled={uploading} />
                        </label>
                    </div>
                    
                    {attachments.length === 0 ? (
                        <p className="text-gray-500 text-sm">بدون پیوست.</p>
                    ) : (
                        <ul className="space-y-2">
                            {attachments.map((att, index) => (
                                <li key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200">
                                    <div className="flex items-center gap-3">
                                        <span className="text-blue-600 font-medium">{att.originalName}</span>
                                        <span className="text-xs text-gray-400">({Math.round(att.size / 1024)} KB)</span>
                                    </div>
                                    <a href={`http://localhost:3000/${att.filePath}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">
                                        دانلود
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '20px', marginTop: '30px' }}>
                    <strong className={styles.label} style={{ marginBottom: '15px', display: 'block' }}>گردش نامه (Workflow History):</strong>
                    {letter.workflows && letter.workflows.length > 0 ? (
                         <div className="relative border-r-2 border-gray-200 mr-4 space-y-8">
                            {letter.workflows.map((wf: any, idx: number) => (
                                <div key={wf.id || idx} className="relative pr-6">
                                    <div className="absolute -right-[9px] top-1 h-4 w-4 rounded-full bg-blue-500 border-2 border-white"></div>
                                    <div className="bg-white p-4 rounded-lg border border-gray-100 shadow-sm">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-bold text-gray-800">
                                                {wf.senderUser ? `${wf.senderUser.firstName} ${wf.senderUser.lastName}` : 'سیستم'}
                                            </span>
                                            <span className="text-xs text-gray-500">{new Date(wf.sentAt).toLocaleString('fa-IR')}</span>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-1">
                                            <span className="font-semibold text-gray-700">اقدام:</span> {wf.actionType === 'ACTION' ? 'جهت اقدام' : 'جهت اطلاع'}
                                        </p>
                                        <p className="text-sm text-gray-600 mb-1">
                                            <span className="font-semibold text-gray-700">گیرنده:</span> {wf.receiverUser ? `${wf.receiverUser.firstName} ${wf.receiverUser.lastName}` : '---'}
                                        </p>
                                        {wf.paraph && (
                                            <div className="bg-yellow-50 p-2 rounded text-sm text-gray-700 mt-2 border border-yellow-100">
                                                <strong>هامش:</strong> {wf.paraph}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                         </div>
                    ) : (
                        <p className="text-gray-500">سابقه‌ای یافت نشد.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

