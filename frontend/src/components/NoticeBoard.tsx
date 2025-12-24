'use client';

import { useState, useEffect } from 'react';
import api from '../utils/api';

interface Notice {
    id: number;
    title: string;
    content: string;
    type: 'banner' | 'announcement';
    imageUrl?: string;
    createdAt: string;
}

export default function NoticeBoard() {
    const [notices, setNotices] = useState<Notice[]>([]);
    const [banners, setBanners] = useState<Notice[]>([]);
    const [announcements, setAnnouncements] = useState<Notice[]>([]);
    const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

    useEffect(() => {
        fetchNotices();
    }, []);

    useEffect(() => {
        if (banners.length > 1) {
            const interval = setInterval(() => {
                setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [banners]);

    const fetchNotices = async () => {
        try {
            const response = await api.get('/notices');
            const data = response.data;
            setNotices(data);
            setBanners(data.filter((n: Notice) => n.type === 'banner'));
            setAnnouncements(data.filter((n: Notice) => n.type === 'announcement'));
        } catch (error) {
            console.error('Failed to fetch notices:', error);
        }
    };

    if (notices.length === 0) return null;

    return (
        <div style={{
            width: '100%',
            maxWidth: '400px',
            backgroundColor: 'var(--surface)',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-lg)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            alignSelf: 'stretch' // Match height if possible or stretch
        }}>
            {/* Header */}
            <div style={{
                padding: '1rem',
                backgroundColor: 'var(--primary)',
                color: 'white',
                textAlign: 'center',
                fontWeight: 'bold'
            }}>
                تابلو اعلانات
            </div>

            {/* Banners Section */}
            {banners.length > 0 && (
                <div style={{ position: 'relative', height: '200px', overflow: 'hidden', backgroundColor: '#e5e7eb' }}>
                    {banners.map((banner, index) => (
                        <div
                            key={banner.id}
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                opacity: index === currentBannerIndex ? 1 : 0,
                                transition: 'opacity 0.5s ease-in-out',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 1
                            }}
                        >
                            {banner.imageUrl ? (
                                <img 
                                    src={banner.imageUrl} 
                                    alt={banner.title} 
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                            ) : (
                                <div style={{ padding: '1rem', textAlign: 'center', width: '100%' }}>
                                    <h3 style={{ margin: '0 0 0.5rem', color: 'var(--text-main)' }}>{banner.title}</h3>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{banner.content}</p>
                                </div>
                            )}
                        </div>
                    ))}
                    {/* Dots */}
                    {banners.length > 1 && (
                        <div style={{
                            position: 'absolute',
                            bottom: '10px',
                            left: '0',
                            right: '0',
                            display: 'flex',
                            justifyContent: 'center',
                            gap: '5px',
                            zIndex: 2
                        }}>
                            {banners.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentBannerIndex(index)}
                                    style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        border: 'none',
                                        backgroundColor: index === currentBannerIndex ? 'var(--primary)' : 'rgba(0,0,0,0.3)',
                                        cursor: 'pointer'
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Announcements List */}
            {announcements.length > 0 && (
                <div style={{ padding: '1rem', flex: 1, overflowY: 'auto' }}>
                    <h4 style={{ margin: '0 0 1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', color: 'var(--text-main)' }}>
                        اطلاعیه‌ها
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {announcements.map((notice) => (
                            <div key={notice.id} style={{
                                padding: '0.75rem',
                                backgroundColor: 'var(--background)',
                                borderRadius: 'var(--radius)',
                                borderRight: '3px solid var(--primary)'
                            }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '0.25rem', color: 'var(--text-main)' }}>{notice.title}</div>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{notice.content}</div>
                                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.5rem', textAlign: 'left' }}>
                                    {new Date(notice.createdAt).toLocaleDateString('fa-IR')}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {announcements.length === 0 && banners.length === 0 && (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    هیچ اعلانی موجود نیست.
                </div>
            )}
        </div>
    );
}

