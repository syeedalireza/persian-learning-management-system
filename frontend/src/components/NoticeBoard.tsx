'use client';

import { useState, useEffect } from 'react';
import api from '../utils/api';
import { ChevronRight, ChevronLeft, Bell } from 'lucide-react';

interface Notice {
    id: number;
    title: string;
    content: string;
    type: 'banner' | 'announcement';
    imageUrl?: string;
    createdAt: string;
}

export default function NoticeBoard() {
    const [banners, setBanners] = useState<Notice[]>([]);
    const [announcements, setAnnouncements] = useState<Notice[]>([]);
    const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchNotices();
    }, []);

    useEffect(() => {
        if (banners.length > 1) {
            const interval = setInterval(() => {
                nextBanner();
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [banners, currentBannerIndex]);

    const fetchNotices = async () => {
        try {
            const response = await api.get('/notices');
            const data = response.data;
            setBanners(data.filter((n: Notice) => n.type === 'banner'));
            setAnnouncements(data.filter((n: Notice) => n.type === 'announcement'));
        } catch (error) {
            console.error('Failed to fetch notices:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const nextBanner = () => {
        setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    };

    const prevBanner = () => {
        setCurrentBannerIndex((prev) => (prev - 1 + banners.length) % banners.length);
    };

    if (isLoading) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-2xl animate-pulse">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (banners.length === 0 && announcements.length === 0) {
        return null;
    }

    return (
        <div className="w-full h-full flex flex-col gap-4">
            {/* Banner Section - Takes available space */}
            {banners.length > 0 ? (
                <div className="relative flex-1 rounded-2xl overflow-hidden shadow-2xl bg-white group min-h-[300px]">
                    {banners.map((banner, index) => (
                        <div
                            key={banner.id}
                            className={`absolute inset-0 transition-all duration-700 ease-in-out transform ${
                                index === currentBannerIndex 
                                    ? 'opacity-100 scale-100' 
                                    : 'opacity-0 scale-105'
                            }`}
                        >
                            {/* Image Background */}
                            {banner.imageUrl ? (
                                <img 
                                    src={banner.imageUrl} 
                                    alt={banner.title} 
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center p-8">
                                    <div className="text-white text-center">
                                        <h3 className="text-3xl font-bold mb-4">{banner.title}</h3>
                                        <p className="text-lg opacity-90">{banner.content}</p>
                                    </div>
                                </div>
                            )}

                            {/* Gradient Overlay for Text Readability */}
                            {banner.imageUrl && (
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                                    <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-md">{banner.title}</h3>
                                    {banner.content && (
                                        <p className="text-white/90 text-sm md:text-base line-clamp-2 drop-shadow-md">
                                            {banner.content}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Navigation Buttons */}
                    {banners.length > 1 && (
                        <>
                            <button 
                                onClick={(e) => { e.preventDefault(); prevBanner(); }}
                                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md p-2 rounded-full text-white transition-all opacity-0 group-hover:opacity-100"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                            <button 
                                onClick={(e) => { e.preventDefault(); nextBanner(); }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-md p-2 rounded-full text-white transition-all opacity-0 group-hover:opacity-100"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>

                            {/* Dots */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                                {banners.map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setCurrentBannerIndex(index)}
                                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                            index === currentBannerIndex 
                                                ? 'bg-white w-6' 
                                                : 'bg-white/50 hover:bg-white/80'
                                        }`}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>
            ) : (
                // Fallback if no banners but announcements exist - maybe a static welcome image
                <div className="flex-1 rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center p-8 min-h-[300px]">
                     <div className="text-white text-center">
                        <h3 className="text-3xl font-bold mb-4">خوش آمدید</h3>
                        <p className="text-lg opacity-90">به سامانه مدیریت آموزشی خوش آمدید</p>
                    </div>
                </div>
            )}

            {/* Ticker Section - Fixed height at bottom */}
            {announcements.length > 0 && (
                <div className="bg-white/90 backdrop-blur-md border border-white/20 rounded-xl shadow-lg p-3 flex items-center gap-4 overflow-hidden relative">
                    <div className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-bold whitespace-nowrap flex items-center gap-2 shadow-sm z-10">
                        <Bell className="w-4 h-4" />
                        <span>اطلاعیه‌ها</span>
                    </div>
                    
                    <div className="flex-1 overflow-hidden relative h-6 mask-linear-fade">
                        <div className="animate-ticker absolute top-0 whitespace-nowrap flex gap-12 items-center h-full">
                            {/* Duplicate list for seamless loop if needed, but CSS loop works with transform */}
                             {announcements.map((notice) => (
                                <div key={notice.id} className="inline-flex items-center gap-2 text-gray-700">
                                    <span className="font-bold text-blue-700">•</span>
                                    <span className="font-bold">{notice.title}:</span>
                                    <span className="text-sm">{notice.content}</span>
                                </div>
                            ))}
                             {/* Duplicate for continuity visual effect if list is short */}
                             {announcements.length < 5 && announcements.map((notice) => (
                                <div key={`dup-${notice.id}`} className="inline-flex items-center gap-2 text-gray-700">
                                    <span className="font-bold text-blue-700">•</span>
                                    <span className="font-bold">{notice.title}:</span>
                                    <span className="text-sm">{notice.content}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
