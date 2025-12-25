'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../admin.module.css';
import api from '../../../../utils/api';

export default function CreateLetterPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [templates, setTemplates] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        type: 'INTERNAL',
        subject: '',
        senderName: '',
        recipientName: '',
        body: '',
        priority: 'NORMAL',
        status: 'DRAFT',
        isOfficial: false,
        headerType: 'DEFAULT'
    });

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const response = await api.get('/secretariat/templates');
            setTemplates(response.data);
        } catch (error) {
            console.error('Error fetching templates:', error);
        }
    };

    const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const templateId = e.target.value;
        if (!templateId) return;
        const template = templates.find(t => t.id === templateId);
        if (template) {
            setFormData(prev => ({
                ...prev,
                subject: prev.subject || template.title, // Only if empty? or overwrite? User can edit later.
                body: template.body
            }));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value 
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/secretariat', formData);
            router.push('/admin/cartable');
        } catch (error) {
            console.error('Error creating letter:', error);
            alert('خطا در ثبت نامه');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.pageTitle}>ثبت نامه جدید</h1>
                <Link href="/admin/cartable">
                    <button className={styles.button} style={{ backgroundColor: '#6b7280', color: 'white' }}>بازگشت</button>
                </Link>
            </div>

            <div className={styles.card} style={{ maxWidth: '800px', margin: '0 auto' }}>
                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>نوع نامه</label>
                        <select 
                            name="type" 
                            value={formData.type} 
                            onChange={handleChange}
                            className={styles.input}
                        >
                            <option value="INTERNAL">مکاتبه داخلی</option>
                            <option value="INCOMING">نامه وارده</option>
                            <option value="OUTGOING">نامه صادره</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>موضوع</label>
                        <input 
                            type="text" 
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            className={styles.input}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>استفاده از قالب آماده</label>
                        <select 
                            onChange={handleTemplateChange}
                            className={styles.input}
                            defaultValue=""
                        >
                            <option value="">انتخاب قالب...</option>
                            {templates.map(t => (
                                <option key={t.id} value={t.id}>{t.title}</option>
                            ))}
                        </select>
                    </div>

                    {formData.type === 'INCOMING' && (
                        <div className={styles.formGroup}>
                            <label className={styles.label}>فرستنده (سازمان/شخص)</label>
                            <input 
                                type="text" 
                                name="senderName"
                                value={formData.senderName}
                                onChange={handleChange}
                                className={styles.input}
                            />
                        </div>
                    )}

                    {formData.type === 'OUTGOING' && (
                        <div className={styles.formGroup}>
                            <label className={styles.label}>گیرنده (سازمان/شخص)</label>
                            <input 
                                type="text" 
                                name="recipientName"
                                value={formData.recipientName}
                                onChange={handleChange}
                                className={styles.input}
                            />
                        </div>
                    )}

                    <div className={styles.formGroup}>
                        <label className={styles.label}>متن نامه</label>
                        <textarea 
                            name="body"
                            value={formData.body}
                            onChange={handleChange}
                            className={styles.input}
                            rows={10}
                        ></textarea>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>اولویت</label>
                        <select 
                            name="priority" 
                            value={formData.priority} 
                            onChange={handleChange}
                            className={styles.input}
                        >
                            <option value="NORMAL">عادی</option>
                            <option value="URGENT">فوری</option>
                            <option value="IMMEDIATE">آنی</option>
                        </select>
                    </div>

                    <div className={styles.formGroup} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <input
                            type="checkbox"
                            name="isOfficial"
                            id="isOfficial"
                            checked={formData.isOfficial}
                            onChange={handleChange}
                            style={{ width: '20px', height: '20px' }}
                        />
                        <label htmlFor="isOfficial" style={{ cursor: 'pointer' }}>ایجاد به عنوان نامه رسمی (سربرگ‌دار)</label>
                    </div>

                    {formData.isOfficial && (
                        <div className={styles.formGroup}>
                            <label className={styles.label}>نوع سربرگ</label>
                            <select 
                                name="headerType" 
                                value={formData.headerType} 
                                onChange={handleChange}
                                className={styles.input}
                            >
                                <option value="DEFAULT">سربرگ پیش‌فرض سازمان</option>
                                <option value="MANAGEMENT">سربرگ مدیریت</option>
                                <option value="FINANCE">سربرگ امور مالی</option>
                            </select>
                        </div>
                    )}

                    <div className={styles.formGroup}>
                        <label className={styles.label}>وضعیت اولیه</label>
                        <select 
                            name="status" 
                            value={formData.status} 
                            onChange={handleChange}
                            className={styles.input}
                        >
                            <option value="DRAFT">پیش‌نویس</option>
                            <option value="SENT">ارسال نهایی / ثبت شده</option>
                        </select>
                    </div>

                    <div style={{ marginTop: '30px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <button 
                            type="submit" 
                            className={`${styles.button} ${styles.buttonPrimary}`}
                            disabled={loading}
                        >
                            {loading ? 'در حال ثبت...' : 'ثبت نامه'}
                        </button>
                        <span className="text-sm text-gray-500 mr-4">
                            * امکان افزودن پیوست پس از ثبت نامه وجود دارد.
                        </span>
                    </div>
                </form>
            </div>
        </div>
    );
}

